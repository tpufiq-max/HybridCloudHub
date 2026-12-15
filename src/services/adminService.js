import { getSupabaseClient } from '../lib/supabaseClient.js';

// Verify administrator identity and database role.

async function requireAdministrator() {

    const client = getSupabaseClient();

    const { data, error } = await client.auth.getUser();

    if (error) throw error;

    if (!data.user) {
        throw new Error('Please sign in again.');
    }

    const { data: isAdmin, error: roleError } =
        await client.rpc('is_admin');

    if (roleError) throw roleError;

    if (isAdmin !== true) {
        throw new Error('Administrator access required.');
    }

    return client;

}

// Validate database query results.

function requireResult(result) {

    if (result.error) {
        throw result.error;
    }

    return result;

}

// Retrieve actual database counts.

async function getCount(client, table, filter) {

    let query = client
        .from(table)
        .select('id', {
            count: 'exact',
            head: true
        });

    if (filter) {
        query = filter(query);
    }

    const result = requireResult(await query);

    if (result.count === null) {
        throw new Error(
            `Unable to retrieve count for ${table}.`
        );
    }

    return result.count;

}

// Retrieve administrator dashboard information.

export async function getAdminDashboardData() {

    const client = await requireAdministrator();

    const [
        usersResult,
        instancesResult,
        snapshotsResult,
        activitiesResult,
        totalUsers,
        totalInstances,
        runningInstances,
        stoppedInstances,
        totalSnapshots,
        failedOperations,
        totalVolumes,
        totalServers
    ] = await Promise.all([

        // Registered user profiles

        client
            .from('profiles')
            .select(
                'id, full_name, role, created_at, updated_at'
            )
            .order('created_at', {
                ascending: false
            })
            .limit(100),

        // Actual VM instance records

        client
            .from('instances')
            .select('*')
            .is('deleted_at', null)
            .order('created_at', {
                ascending: false
            })
            .limit(100),

        // Actual snapshot records

        client
            .from('snapshots')
            .select('*')
            .is('deleted_at', null)
            .order('created_at', {
                ascending: false
            })
            .limit(100),

        // Actual activity records

        client
            .from('activity_logs')
            .select('*')
            .order('created_at', {
                ascending: false
            })
            .limit(100),

        // Total registered profiles

        getCount(client, 'profiles'),

        // Total non-deleted instances

        getCount(
            client,
            'instances',
            query => query.is('deleted_at', null)
        ),

        // Running instances

        getCount(
            client,
            'instances',
            query => query
                .is('deleted_at', null)
                .eq('state', 'running')
        ),

        // Stopped instances

        getCount(
            client,
            'instances',
            query => query
                .is('deleted_at', null)
                .eq('state', 'stopped')
        ),

        // Total non-deleted snapshots

        getCount(
            client,
            'snapshots',
            query => query.is('deleted_at', null)
        ),

        // Failed operation events

        getCount(
            client,
            'activity_logs',
            query => query.eq('status', 'failed')
        ),

        // Total non-deleted storage volumes

        getCount(
            client,
            'volumes',
            query => query.is('deleted_at', null)
        ),

        // Registered servers

        getCount(client, 'servers')

    ]);

    // Reject incomplete or failed database responses.

    const users = requireResult(usersResult).data;

    const instances =
        requireResult(instancesResult).data;

    const snapshots =
        requireResult(snapshotsResult).data;

    const activities =
        requireResult(activitiesResult).data;

    // Recheck administrator authorization.

    await requireAdministrator();

    return {

        users: users.map(user => ({

            ...user,

            name: user.full_name,

            // Authentication emails and account status
            // require a trusted backend endpoint.

            email: null,
            status: null

        })),

        instances,

        snapshots,

        activities,

        statistics: {

            totalUsers,

            totalInstances,

            runningInstances,

            stoppedInstances,

            totalSnapshots,

            failedOperations,

            totalVolumes,

            totalServers

        },

        databaseConnected: true,

        fetchedAt: new Date().toISOString(),

        recordLimit: 100

    };

}