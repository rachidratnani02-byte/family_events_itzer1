import { createClient } from '@supabase/supabase-js';

// تم تحديث الإعدادات لترتبط بمشروعك الخاص على Supabase
const supabaseUrl = 'https://wrbhnueameyuyiixlxda.supabase.co';
const supabaseAnonKey = 'sb_publishable_LNl6-3WlCJiFg0em0_WfhA_Pkcc3mdP';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);