
import { getAuthenticatedSupabase } from './supabaseAccess.js';

// Submit a new instance configuration.
export async function createInstance(configuration) {
    const { client } = await getAuthenticatedSupabase();

    const { data, error } = await client.rpc(
        'submit_instance_request',
        {
            p_config: configuration
        }
    );

    if (error) {
        throw new Error(error.message);
    }

    if (typeof data !== 'string' || !data) {
        throw new Error(
            'The database did not return an instance ID.'
        );
    }

    return {
        id: data,
        state: 'pending'
    };
}

// Retrieve instances belonging to the signed-in user.
export async function getInstances() {
    const { client, userId } =
        await getAuthenticatedSupabase();

    const { data, error } = await client
        .from('instances')
        .select('*')
        .eq('owner_id', userId)
        .is('deleted_at', null)
        .order('created_at', {
            ascending: false
        });

    if (error) {
        throw new Error(error.message);
    }

    return data || [];
}

// Retrieve a single instance belonging to the user.
export async function getInstance(instanceId) {
    const { client, userId } =
        await getAuthenticatedSupabase();

    const { data, error } = await client
        .from('instances')
        .select('*')
        .eq('id', instanceId)
        .eq('owner_id', userId)
        .is('deleted_at', null)
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return data;
}
