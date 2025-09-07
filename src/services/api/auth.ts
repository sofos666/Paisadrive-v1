import { supabase } from "@/lib/supabase";

export const getUserProfile = async (userId: string) => {
    const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', userId)
        .single();

    if (error) {
        // Don't throw if the user just doesn't have a profile yet
        if (error.code === 'PGRST116') {
            return null;
        }
        console.error("Error fetching user profile:", error);
        throw new Error(error.message);
    }

    return data;
};
