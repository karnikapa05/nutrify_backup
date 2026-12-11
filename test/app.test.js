const assert = require('node:assert/strict');
const { after, before, describe, test } = require('node:test');
const mongoose = require('mongoose');

process.env.secret_key = process.env.secret_key || 'test_jwt_secret_key';

const userModel = require('../models/userSchema');
const foodModel = require('../models/foodSchema');
const trackModel = require('../models/trackSchema');
const app = require('../app');

const usersStore = [];
const foodsStore = [];
const tracksStore = [];

function createQueryChain(result) {
    return {
        _res: result,
        select() {
            return this;
        },
        sort() {
            return this;
        },
        populate() {
            return this;
        },
        then(resolve, reject) {
            return Promise.resolve(this._res).then(resolve, reject);
        }
    };
}

function attachInMemoryStubs() {
    userModel.findOne = async (query) => {
        const found = usersStore.find((u) => u.email === query.email) || null;
        return found;
    };
    userModel.create = async (doc) => {
        const created = {
            ...doc,
            _id: new mongoose.Types.ObjectId(),
            createdAt: new Date(),
            updatedAt: new Date()
        };
        usersStore.push(created);
        return created;
    };
    userModel.findById = (id) => {
        const found = usersStore.find((u) => String(u._id) === String(id)) || null;
        return createQueryChain(found ? { ...found, password: 'hidden' } : null);
    };
    userModel.findByIdAndUpdate = (id, updates) => {
        const idx = usersStore.findIndex((u) => String(u._id) === String(id));
        if (idx === -1) return createQueryChain(null);
        usersStore[idx] = { ...usersStore[idx], ...updates, updatedAt: new Date() };
        return createQueryChain({ ...usersStore[idx] });
    };
    userModel.findByIdAndDelete = async (id) => {
        const idx = usersStore.findIndex((u) => String(u._id) === String(id));
        if (idx === -1) return null;
        const [removed] = usersStore.splice(idx, 1);
        return removed;
    };
    userModel.find = () => createQueryChain(usersStore.map((u) => ({ ...u })));
    userModel.countDocuments = async (query = {}) => {
        if (!query.role) return usersStore.length;
        return usersStore.filter((u) => u.role === query.role).length;
    };

    foodModel.find = (query = {}) => {
        if (query?.name?.$regex) {
            const re = new RegExp(query.name.$regex, query.name.$options || 'i');
            return createQueryChain(foodsStore.filter((f) => re.test(f.name)));
        }
        return createQueryChain([...foodsStore]);
    };
    foodModel.create = async (doc) => {
        const created = { ...doc, _id: new mongoose.Types.ObjectId() };
        foodsStore.push(created);
        return created;
    };
    foodModel.findByIdAndUpdate = async (id, updates) => {
        const idx = foodsStore.findIndex((f) => String(f._id) === String(id));
        if (idx === -1) return null;
        foodsStore[idx] = { ...foodsStore[idx], ...updates };
        return foodsStore[idx];
    };
    foodModel.findByIdAndDelete = async (id) => {
        const idx = foodsStore.findIndex((f) => String(f._id) === String(id));
        if (idx === -1) return null;
        const [removed] = foodsStore.splice(idx, 1);
        return removed;
    };
    foodModel.countDocuments = async () => foodsStore.length;

    trackModel.create = async (doc) => {
        const created = {
            ...doc,
            _id: new mongoose.Types.ObjectId(),
            date: doc.date || '11/12/2026',
            createdAt: new Date()
        };
        tracksStore.push(created);
        return created;
    };
    trackModel.findOne = async (query) =>
        tracksStore.find((t) => String(t.userId) === String(query.userId)) || null;
    trackModel.find = (query) => {
        const matches = tracksStore
            .filter(
                (t) =>
                    String(t.userId) === String(query.userId) &&
                    (!query.date || t.date === query.date)
            )
            .map((t) => ({
                ...t,
                userId: usersStore.find((u) => String(u._id) === String(t.userId)) || t.userId,
                foodId: foodsStore.find((f) => String(f._id) === String(t.foodId)) || t.foodId
            }));
        return createQueryChain(matches);
    };
    trackModel.findById = async (id) =>
        tracksStore.find((t) => String(t._id) === String(id)) || null;
    trackModel.findByIdAndDelete = async (id) => {
        const idx = tracksStore.findIndex((t) => String(t._id) === String(id));
        if (idx === -1) return null;
        const [removed] = tracksStore.splice(idx, 1);
        return removed;
    };
    trackModel.countDocuments = async () => tracksStore.length;
}

let server;
let baseUrl;
let userToken;
let userId;
let adminToken;
let adminId;
let createdFoodId;
let createdTrackId;

describe('Nutrify API integration tests (mocked Mongoose layer)', () => {
    before(async () => {
        attachInMemoryStubs();
        await new Promise((resolve) => {
            server = app.listen(0, '127.0.0.1', resolve);
        });
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
    });

    after(async () => {
        await new Promise((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
        });
    });

    test('GET /api/health returns 200 and unknown routes return 404 JSON', async () => {
        const health = await fetch(`${baseUrl}/api/health`);
        assert.equal(health.status, 200);
        const healthBody = await health.json();
        assert.equal(healthBody.status, 'ok');

        const missing = await fetch(`${baseUrl}/not-a-route`);
        assert.equal(missing.status, 404);
    });

    test('User & Admin registration, login, wrong-password rejection, and duplicate rejection', async () => {
        const regUser = await fetch(`${baseUrl}/api/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Normal User',
                age: 24,
                email: 'user@nutrify.test',
                password: 'Password123!',
                height: 172,
                weight: 68,
                role: 'user'
            })
        });
        assert.equal(regUser.status, 201);

        const dupUser = await fetch(`${baseUrl}/api/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Normal User',
                age: 24,
                email: 'user@nutrify.test',
                password: 'Password123!',
                height: 172,
                weight: 68,
                role: 'user'
            })
        });
        assert.equal(dupUser.status, 409);

        const regAdmin = await fetch(`${baseUrl}/api/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Kitchen Admin',
                age: 30,
                email: 'admin@nutrify.test',
                password: 'AdminPassword123!',
                height: 175,
                weight: 72,
                role: 'admin'
            })
        });
        assert.equal(regAdmin.status, 201);

        const badLogin = await fetch(`${baseUrl}/api/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'user@nutrify.test', password: 'WrongPassword1!' })
        });
        assert.equal(badLogin.status, 401);

        const userLogin = await fetch(`${baseUrl}/api/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'user@nutrify.test', password: 'Password123!' })
        });
        assert.equal(userLogin.status, 200);
        const userLoginBody = await userLogin.json();
        assert.ok(userLoginBody.Token);
        userToken = userLoginBody.Token;
        userId = String(userLoginBody.user.id);
        assert.equal(userLoginBody.user.role, 'user');

        const adminLogin = await fetch(`${baseUrl}/api/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@nutrify.test', password: 'AdminPassword123!' })
        });
        assert.equal(adminLogin.status, 200);
        const adminLoginBody = await adminLogin.json();
        assert.ok(adminLoginBody.Token);
        adminToken = adminLoginBody.Token;
        adminId = String(adminLoginBody.user.id);
        assert.equal(adminLoginBody.user.role, 'admin');
    });

    test('Role-based authorization blocks normal users from Admin APIs', async () => {
        const unauth = await fetch(`${baseUrl}/api/foods/foods`);
        assert.equal(unauth.status, 401);

        const forbiddenUsers = await fetch(`${baseUrl}/api/users`, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        assert.equal(forbiddenUsers.status, 403);

        const forbiddenFoodCreate = await fetch(`${baseUrl}/api/foods/addnewfoods`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${userToken}`
            },
            body: JSON.stringify({ name: 'Unauthorized Food' })
        });
        assert.equal(forbiddenFoodCreate.status, 403);

        const forbiddenStats = await fetch(`${baseUrl}/api/tracks/stats`, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        assert.equal(forbiddenStats.status, 403);
    });

    test('Admin can perform full Food CRUD and User CRUD + stats', async () => {
        const createFood = await fetch(`${baseUrl}/api/foods/addnewfoods`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: 'Paneer Tikka Bowl',
                category: 'Bowls',
                image: 'https://example.com/paneer.jpg',
                servingSize: 200,
                servingUnit: 'g',
                calories: 380,
                protein: 24,
                carbs: 28,
                fats: 18,
                fiber: 5,
                sugar: 4,
                saturatedFat: 7,
                cholesterol: 35,
                sodium: 520,
                potassium: 340,
                vitaminC: 15,
                calcium: 220,
                iron: 2.5,
                foodType: 'Vegetarian'
            })
        });
        assert.equal(createFood.status, 201);
        const createdFoodBody = await createFood.json();
        createdFoodId = String(createdFoodBody.food._id);

        const updateFood = await fetch(`${baseUrl}/api/foods/${createdFoodId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${adminToken}`
            },
            body: JSON.stringify({ calories: 410 })
        });
        assert.equal(updateFood.status, 200);
        const updatedFoodBody = await updateFood.json();
        assert.equal(updatedFoodBody.food.calories, 410);

        const listUsers = await fetch(`${baseUrl}/api/users`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        assert.equal(listUsers.status, 200);
        const usersList = await listUsers.json();
        assert.equal(usersList.length, 2);

        const statsRes = await fetch(`${baseUrl}/api/tracks/stats`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        assert.equal(statsRes.status, 200);
        const statsBody = await statsRes.json();
        assert.equal(statsBody.totalUsers, 2);
        assert.equal(statsBody.totalFoods, 1);
    });

    test('Normal user can manage profile, search foods, track meals by date, and delete own track', async () => {
        const meRes = await fetch(`${baseUrl}/api/users/me`, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        assert.equal(meRes.status, 200);
        const meBody = await meRes.json();
        assert.equal(meBody.email, 'user@nutrify.test');

        const updateProfile = await fetch(`${baseUrl}/api/users/me`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${userToken}`
            },
            body: JSON.stringify({ name: 'Updated User', age: 25, height: 174, weight: 67 })
        });
        assert.equal(updateProfile.status, 200);
        const updatedProfileBody = await updateProfile.json();
        assert.equal(updatedProfileBody.user.name, 'Updated User');

        const searchRes = await fetch(`${baseUrl}/api/foods/food/paneer`, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        assert.equal(searchRes.status, 200);
        const searchBody = await searchRes.json();
        assert.equal(searchBody.length, 1);

        const addTrackRes = await fetch(`${baseUrl}/api/tracks/addtracks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${userToken}`
            },
            body: JSON.stringify({
                userId,
                foodId: createdFoodId,
                quantity: 1.5,
                date: '11/12/2026'
            })
        });
        assert.equal(addTrackRes.status, 201);
        const addTrackBody = await addTrackRes.json();
        createdTrackId = String(addTrackBody.track._id);

        const trackByDateRes = await fetch(`${baseUrl}/api/tracks/mytrack/${userId}/2026-12-11`, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        assert.equal(trackByDateRes.status, 200);
        const trackByDateBody = await trackByDateRes.json();
        assert.equal(trackByDateBody.length, 1);
        assert.equal(trackByDateBody[0].quantity, 1.5);

        const crossUserTrack = await fetch(`${baseUrl}/api/tracks/mytrack/${adminId}/2026-12-11`, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        assert.equal(crossUserTrack.status, 403);

        const delTrack = await fetch(`${baseUrl}/api/tracks/${createdTrackId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${userToken}` }
        });
        assert.equal(delTrack.status, 200);

        const delFood = await fetch(`${baseUrl}/api/foods/${createdFoodId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        assert.equal(delFood.status, 200);
    });
});
