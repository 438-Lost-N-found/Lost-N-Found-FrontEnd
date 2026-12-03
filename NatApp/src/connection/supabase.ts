import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';


const supabaseUrl = 'https://yotkmxfezbglmozhdire.supabase.co';
const supabaseKey = 'sb_publishable_-fywxWebVucnW-JR75Hq_w_BBJO0EPc';

const authOptions = Platform.OS === 'web'
    ? {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
    }
    : {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        storage: AsyncStorage,
        
    };

    export const supabase = createClient(supabaseUrl, supabaseKey, { auth: authOptions, });
