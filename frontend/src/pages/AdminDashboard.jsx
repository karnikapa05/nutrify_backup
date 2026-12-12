import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import AddFoodModal from '../components/AddFoodModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import {
  createUserByAdmin,
  deleteFood,
  deleteUserByAdmin,
  getAdminStats,
  getAllFoods,
  getAllUsers,
  updateUserByAdmin,
} from '../services/api';
import './AdminDashboard.css';

const EMPTY_USER_FORM = {
  name: '',
  email: '',
  password: '',
  age: '',
  height: '',
  weight: '',
  role: 'user',
};

export default function AdminDashboard() {
  const { user: currentUser, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [activeTab, setActiveTab] = useState('users');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAdmins: 0,
    totalRegularUsers: 0,
    totalFoods: 0,
    totalTracks: 0,
  });
  const [users, setUsers] = useState([]);
  const [foods, setFoods] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  // Food Modal State
  const [foodModalOpen, setFoodModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState(null);

  // User Modal State
  const userDialogRef = useRef(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState(EMPTY_USER_FORM);
  const [userSubmitting, setUserSubmitting] = useState(false);
  const [userFormError, setUserFormError] = useState('');

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, foodsRes] = await Promise.all([
        getAdminStats(),
        getAllUsers(),
        getAllFoods(),
      ]);
      setStats({
        totalUsers: Number(statsRes?.totalUsers) || usersRes.length,
        totalAdmins: Number(statsRes?.totalAdmins) || 0,
        totalRegularUsers: Number(statsRes?.totalRegularUsers) || 0,
        totalFoods: Number(statsRes?.totalFoods) || foodsRes.length,
        totalTracks: Number(statsRes?.totalTracks) || 0,
      });
      setUsers(usersRes);
      setFoods(foodsRes);
    } catch (err) {
      if (err.status === 401) {
        logout();
      } else {
        setError(err.message || 'Failed to load Admin Dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    const dialog = userDialogRef.current;
    if (!dialog) return;
    if (userModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!userModalOpen && dialog.open) {
      dialog.close();
    }
  }, [userModalOpen]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.role?.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return foods;
    return foods.filter(
      (f) =>
        f.name?.toLowerCase().includes(q) ||
        f.category?.toLowerCase().includes(q) ||
        f.foodType?.toLowerCase().includes(q)
    );
  }, [foods, searchQuery]);

  const openCreateUserModal = () => {
    setEditingUser(null);
    setUserForm(EMPTY_USER_FORM);
    setUserFormError('');
    setUserModalOpen(true);
  };

  const openEditUserModal = (targetUser) => {
    setEditingUser(targetUser);
    setUserForm({
      name: targetUser.name || '',
      email: targetUser.email || '',
      password: '',
      age: targetUser.age ?? '',
      height: targetUser.height ?? '',
      weight: targetUser.weight ?? '',
      role: targetUser.role || 'user',
    });
    setUserFormError('');
    setUserModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setUserSubmitting(true);
    setUserFormError('');
    try {
      if (editingUser?._id) {
        const payload = {
          name: userForm.name.trim(),
          email: userForm.email.trim(),
          age: Number(userForm.age),
          height: Number(userForm.height),
          weight: Number(userForm.weight),
          role: userForm.role,
        };
        if (userForm.password.trim()) {
          payload.password = userForm.password;
        }
        await updateUserByAdmin(editingUser._id, payload);
        setActionMsg(`Updated user "${payload.name}".`);
      } else {
        await createUserByAdmin(userForm);
        setActionMsg(`Created user "${userForm.name.trim()}".`);
      }
      setUserModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      setUserFormError(err.message || 'Unable to save user.');
    } finally {
      setUserSubmitting(false);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (targetUser._id === currentUser?.id) return;
    if (!window.confirm(`Delete user "${targetUser.name}" (${targetUser.email})?`)) {
      return;
    }
    setError('');
    setActionMsg('');
    try {
      await deleteUserByAdmin(targetUser._id);
      setActionMsg(`Deleted user "${targetUser.name}".`);
      await loadDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to delete user.');
    }
  };

  const handleDeleteFood = async (food) => {
    if (!window.confirm(`Delete food item "${food.name}"?`)) {
      return;
    }
    setError('');
    setActionMsg('');
    try {
      await deleteFood(food._id);
      setActionMsg(`Deleted food "${food.name}".`);
      await loadDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to delete food item.');
    }
  };

  const handleTabKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab((prev) => (prev === 'users' ? 'foods' : 'users'));
    }
  };

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-workspace">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onToggleMobileNav={() => setSidebarOpen((p) => !p)}
          onOpenAddFood={() => {
            setEditingFood(null);
            setFoodModalOpen(true);
          }}
        />

        <main className="admin-main">
          <div className="admin-header">
            <div>
              <p className="admin-eyebrow">Admin Control Center</p>
              <h1 className="admin-title">Nutrify Admin Dashboard</h1>
              <p className="admin-subtitle">
                Manage platform users, foods &amp; nutrition profiles, and live database stats.
              </p>
            </div>

            <div className="admin-header-actions">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={loadDashboardData}
                disabled={loading}
              >
                <RefreshCw size={15} aria-hidden="true" />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={
                  activeTab === 'users'
                    ? openCreateUserModal
                    : () => {
                        setEditingFood(null);
                        setFoodModalOpen(true);
                      }
                }
              >
                <Plus size={16} aria-hidden="true" />
                <span>{activeTab === 'users' ? 'New User' : 'New Food'}</span>
              </button>
            </div>
          </div>

          {/* Dashboard Statistics */}
          <section className="admin-stats-grid" aria-label="Platform statistics">
            <article className="admin-stat-card">
              <span className="admin-stat-icon">
                <Users size={18} aria-hidden="true" />
              </span>
              <div>
                <span className="admin-stat-label">Total Users</span>
                <strong className="admin-stat-val">{stats.totalUsers}</strong>
                <span className="admin-stat-meta">
                  {stats.totalRegularUsers} customers &bull; {stats.totalAdmins} admins
                </span>
              </div>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">
                <Shield size={18} aria-hidden="true" />
              </span>
              <div>
                <span className="admin-stat-label">Kitchen Admins</span>
                <strong className="admin-stat-val">{stats.totalAdmins}</strong>
                <span className="admin-stat-meta">Role-verified accounts</span>
              </div>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">
                <Utensils size={18} aria-hidden="true" />
              </span>
              <div>
                <span className="admin-stat-label">Foods &amp; Recipes</span>
                <strong className="admin-stat-val">{stats.totalFoods}</strong>
                <span className="admin-stat-meta">MongoDB food catalog</span>
              </div>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">
                <Activity size={18} aria-hidden="true" />
              </span>
              <div>
                <span className="admin-stat-label">Logged Meals</span>
                <strong className="admin-stat-val">{stats.totalTracks}</strong>
                <span className="admin-stat-meta">Total track entries</span>
              </div>
            </article>
          </section>

          {actionMsg && (
            <div className="auth-alert is-success" role="status">
              {actionMsg}
            </div>
          )}

          {error && (
            <div className="home-error-banner" role="alert">
              <span>{error}</span>
              <button type="button" className="retry-btn" onClick={loadDashboardData}>
                Retry
              </button>
            </div>
          )}

          {/* Accessible Tabs + Filter */}
          <div className="admin-toolbar">
            <div
              className="admin-tablist"
              role="tablist"
              aria-label="Admin management sections"
              onKeyDown={handleTabKeyDown}
            >
              <button
                type="button"
                role="tab"
                id="tab-users"
                aria-selected={activeTab === 'users'}
                tabIndex={activeTab === 'users' ? 0 : -1}
                className="admin-tab"
                onClick={() => setActiveTab('users')}
              >
                Users ({users.length})
              </button>
              <button
                type="button"
                role="tab"
                id="tab-foods"
                aria-selected={activeTab === 'foods'}
                tabIndex={activeTab === 'foods' ? 0 : -1}
                className="admin-tab"
                onClick={() => setActiveTab('foods')}
              >
                Foods &amp; Recipes ({foods.length})
              </button>
            </div>

            <search className="admin-search-box">
              <Search size={16} aria-hidden="true" />
              <label htmlFor="admin-filter-input" className="visually-hidden">
                Filter records
              </label>
              <input
                id="admin-filter-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === 'users'
                    ? 'Filter users by name, email, or role...'
                    : 'Filter foods by name, category, or type...'
                }
              />
            </search>
          </div>

          {loading ? (
            <div className="admin-loading-box" aria-busy="true">
              Loading management data from MongoDB...
            </div>
          ) : (
            <>
              {/* Users Tab Panel */}
              <div
                role="tabpanel"
                aria-labelledby="tab-users"
                hidden={activeTab !== 'users'}
              >
                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="users-table-caption"
                  className="admin-table-wrapper"
                >
                  <table className="admin-table admin-users-table">
                    <caption id="users-table-caption" className="visually-hidden">
                      Registered Nutrify users
                    </caption>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Metrics</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="admin-empty-cell">
                            No users match your filter.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => {
                          const isSelf = u._id === currentUser?.id;
                          return (
                            <tr key={u._id}>
                              <th>{u.name}</th>
                              <td>{u.email}</td>
                              <td>
                                <span
                                  className={`admin-role-pill ${
                                    u.role === 'admin' ? 'is-admin' : 'is-user'
                                  }`}
                                >
                                  {u.role}
                                </span>
                              </td>
                              <td>
                                {u.age} yrs &bull; {u.height} cm &bull; {u.weight} kg
                              </td>
                              <td>
                                <div className="admin-row-actions">
                                  <button
                                    type="button"
                                    className="admin-icon-action"
                                    onClick={() => openEditUserModal(u)}
                                    aria-label={`Edit ${u.name}`}
                                  >
                                    <Edit3 size={15} aria-hidden="true" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-action is-danger"
                                    disabled={isSelf}
                                    onClick={() => handleDeleteUser(u)}
                                    aria-label={
                                      isSelf
                                        ? 'Cannot delete active admin'
                                        : `Delete ${u.name}`
                                    }
                                    title={
                                      isSelf ? 'Cannot delete your active account' : undefined
                                    }
                                  >
                                    <Trash2 size={15} aria-hidden="true" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Foods Tab Panel */}
              <div
                role="tabpanel"
                aria-labelledby="tab-foods"
                hidden={activeTab !== 'foods'}
              >
                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="foods-table-caption"
                  className="admin-table-wrapper"
                >
                  <table className="admin-table admin-foods-table">
                    <caption id="foods-table-caption" className="visually-hidden">
                      Nutrify food and recipe catalog
                    </caption>
                    <thead>
                      <tr>
                        <th>Food / Dish</th>
                        <th>Category</th>
                        <th>Type</th>
                        <th>Serving</th>
                        <th>Nutrition</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFoods.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="admin-empty-cell">
                            No food items match your filter.
                          </td>
                        </tr>
                      ) : (
                        filteredFoods.map((food) => (
                          <tr key={food._id}>
                            <th>{food.name}</th>
                            <td>{food.category}</td>
                            <td>
                              <span
                                className={`admin-type-pill ${
                                  food.foodType === 'Vegetarian' ? 'is-veg' : 'is-nonveg'
                                }`}
                              >
                                {food.foodType}
                              </span>
                            </td>
                            <td>
                              {food.servingSize} {food.servingUnit}
                            </td>
                            <td>
                              {food.calories} kcal &bull; P:{food.protein}g &bull; C:
                              {food.carbs}g &bull; F:{food.fats}g
                            </td>
                            <td>
                              <div className="admin-row-actions">
                                <button
                                  type="button"
                                  className="admin-icon-action"
                                  onClick={() => {
                                    setEditingFood(food);
                                    setFoodModalOpen(true);
                                  }}
                                  aria-label={`Edit ${food.name}`}
                                >
                                  <Edit3 size={15} aria-hidden="true" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className="admin-icon-action is-danger"
                                  onClick={() => handleDeleteFood(food)}
                                  aria-label={`Delete ${food.name}`}
                                >
                                  <Trash2 size={15} aria-hidden="true" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </main>

        <Footer />
      </div>

      {/* Create / Edit Food Modal */}
      <AddFoodModal
        open={foodModalOpen}
        initialFood={editingFood}
        onClose={() => {
          setFoodModalOpen(false);
          setEditingFood(null);
        }}
        onCreated={() => {
          setActionMsg(
            editingFood ? `Updated food "${editingFood.name}".` : 'Added new food item.'
          );
          loadDashboardData();
        }}
      />

      {/* Create / Edit User Dialog */}
      <dialog
        ref={userDialogRef}
        className="add-food-dialog"
        aria-labelledby="admin-user-dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          setUserModalOpen(false);
        }}
      >
        <div className="add-food-header">
          <h2 id="admin-user-dialog-title">
            {editingUser ? `Edit User: ${editingUser.name}` : 'Create New User'}
          </h2>
          <button
            type="button"
            className="add-food-close"
            onClick={() => setUserModalOpen(false)}
            aria-label="Close user dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {userFormError && (
          <div className="add-food-error" role="alert">
            {userFormError}
          </div>
        )}

        <form className="add-food-form" onSubmit={handleSaveUser}>
          <div className="add-food-grid">
            <div className="modal-field modal-span-2">
              <label htmlFor="au-name">Full Name</label>
              <input
                id="au-name"
                name="name"
                minLength={3}
                required
                value={userForm.name}
                onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>

            <div className="modal-field modal-span-2">
              <label htmlFor="au-email">Email Address</label>
              <input
                id="au-email"
                name="email"
                type="email"
                required
                value={userForm.email}
                onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
              />
            </div>

            <div className="modal-field modal-span-2">
              <label htmlFor="au-password">
                {editingUser ? 'New Password (leave blank to keep current)' : 'Password (min 8 chars)'}
              </label>
              <input
                id="au-password"
                name="password"
                type="password"
                minLength={editingUser ? undefined : 8}
                required={!editingUser}
                value={userForm.password}
                onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
              />
            </div>

            <div className="modal-field">
              <label htmlFor="au-age">Age (16+)</label>
              <input
                id="au-age"
                name="age"
                type="number"
                min={16}
                required
                value={userForm.age}
                onChange={(e) => setUserForm((p) => ({ ...p, age: e.target.value }))}
              />
            </div>

            <div className="modal-field">
              <label htmlFor="au-role">Role</label>
              <select
                id="au-role"
                name="role"
                value={userForm.role}
                onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value }))}
              >
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>

            <div className="modal-field">
              <label htmlFor="au-height">Height (cm)</label>
              <input
                id="au-height"
                name="height"
                type="number"
                min={50}
                required
                value={userForm.height}
                onChange={(e) => setUserForm((p) => ({ ...p, height: e.target.value }))}
              />
            </div>

            <div className="modal-field">
              <label htmlFor="au-weight">Weight (kg)</label>
              <input
                id="au-weight"
                name="weight"
                type="number"
                min={20}
                required
                value={userForm.weight}
                onChange={(e) => setUserForm((p) => ({ ...p, weight: e.target.value }))}
              />
            </div>
          </div>

          <div className="add-food-actions">
            <button
              type="button"
              className="modal-cancel-btn"
              onClick={() => setUserModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="modal-submit-btn" disabled={userSubmitting}>
              {userSubmitting
                ? 'Saving...'
                : editingUser
                  ? 'Save User'
                  : 'Create User'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
