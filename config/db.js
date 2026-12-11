const dns = require('dns').promises;
const net = require('net');
const mongoose = require('mongoose');

let listenersRegistered = false;

/**
 * Validates MONGO_URI syntax without exposing credentials in logs or errors.
 */
function parseAndValidateMongoUri(rawUri) {
    if (!rawUri || typeof rawUri !== 'string' || !rawUri.trim()) {
        throw new Error('MONGO_URI is not configured in environment variables.');
    }

    const trimmedUri = rawUri.trim();
    if (!trimmedUri.startsWith('mongodb://') && !trimmedUri.startsWith('mongodb+srv://')) {
        throw new Error('MONGO_URI must start with "mongodb://" or "mongodb+srv://".');
    }

    let parsed;
    try {
        parsed = new URL(trimmedUri);
    } catch {
        throw new Error(
            'MONGO_URI is malformed. If your database password contains special characters (@, :, /, ?, #, %, &), URL-encode them.'
        );
    }

    if (!parsed.hostname) {
        throw new Error('MONGO_URI is missing the cluster hostname.');
    }

    if (!parsed.username || !parsed.password) {
        throw new Error('MONGO_URI is missing the database username or password.');
    }

    if (!parsed.pathname || parsed.pathname === '/') {
        console.warn('Warning: MONGO_URI does not specify a database name; Mongoose will default to "test".');
    }

    return {
        uri: trimmedUri,
        protocol: parsed.protocol,
        hostname: parsed.hostname
    };
}

/**
 * Probes TCP port 27017 reachability on a target host with a short timeout.
 */
function probeTcpPort(host, port = 27017, timeoutMs = 4000) {
    return new Promise((resolve) => {
        const socket = net.connect({ host, port, timeout: timeoutMs }, () => {
            socket.destroy();
            resolve({ ok: true });
        });

        socket.on('timeout', () => {
            socket.destroy();
            resolve({ ok: false, reason: 'TCP_TIMEOUT' });
        });

        socket.on('error', (err) => {
            resolve({ ok: false, reason: err.code || err.message });
        });
    });
}

/**
 * Produces safe, actionable diagnostics when MongoDB Atlas connection fails.
 */
async function logConnectionDiagnostics(err, parsedInfo) {
    const message = err?.message || 'Unknown error';
    const code = err?.code;

    console.error('MongoDB Connection Failed:', message);

    if (
        code === 8000 ||
        /auth(entication)? failed|bad auth/i.test(message)
    ) {
        console.error(
            'Diagnostic: Database authentication failed. Verify the Atlas Database Access username/password, user role permissions, and URL-encoding of special password characters.'
        );
        return;
    }

    if (/querySrv|ENOTFOUND|ESERVFAIL|EAI_AGAIN/i.test(message)) {
        console.error(
            'Diagnostic: DNS/SRV resolution failed for cluster host "' +
                parsedInfo.hostname +
                '". Check the cluster hostname in MONGO_URI, local DNS settings (e.g., 8.8.8.8 / 1.1.1.1), or try the standard non-SRV connection string from Atlas.'
        );
        return;
    }

    if (
        err?.name === 'MongooseServerSelectionError' ||
        /Could not connect to any servers|Server selection timed out/i.test(message)
    ) {
        try {
            let probeHost = parsedInfo.hostname;
            let probePort = 27017;

            if (parsedInfo.protocol === 'mongodb+srv:') {
                const srvRecords = await dns.resolveSrv(`_mongodb._tcp.${parsedInfo.hostname}`);
                if (srvRecords.length > 0) {
                    probeHost = srvRecords[0].name;
                    probePort = srvRecords[0].port || 27017;
                }
            }

            const tcpResult = await probeTcpPort(probeHost, probePort);
            if (!tcpResult.ok) {
                console.error(
                    `Diagnostic: DNS resolved, but outbound TCP to ${probeHost}:${probePort} failed (${tcpResult.reason}). ` +
                        'Your current network/Wi-Fi or firewall is likely blocking outbound port 27017 (or the Atlas cluster is paused/unreachable). ' +
                        'Test on another network (such as a mobile hotspot) and ensure your Atlas cluster is active.'
                );
            } else {
                console.error(
                    `Diagnostic: Outbound TCP to ${probeHost}:${probePort} succeeded, but MongoDB server selection failed. ` +
                        'Check MongoDB Atlas Network Access (whitelist your current IP locally, or 0.0.0.0/0 for Render) and confirm the cluster is not paused.'
                );
            }
        } catch (diagErr) {
            console.error(
                `Diagnostic: Could not resolve MongoDB SRV records for ${parsedInfo.hostname} (${diagErr.code || diagErr.message}).`
            );
        }
    }
}

function registerConnectionListeners() {
    if (listenersRegistered) {
        return;
    }
    listenersRegistered = true;

    mongoose.connection.on('error', (err) => {
        console.error('MongoDB runtime error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
        console.warn('MongoDB disconnected.');
    });
}

const connectdb = async () => {
    const parsedInfo = parseAndValidateMongoUri(process.env.MONGO_URI);
    registerConnectionListeners();

    try {
        await mongoose.connect(parsedInfo.uri, {
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 10000,
            socketTimeoutMS: 45000,
            family: 4
        });

        console.log(
            `MongoDB Atlas Connected Successfully (database: ${mongoose.connection.name})`
        );
    } catch (err) {
        await logConnectionDiagnostics(err, parsedInfo);
        throw err;
    }
};

module.exports = connectdb;
