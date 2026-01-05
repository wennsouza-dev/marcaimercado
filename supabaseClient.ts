
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ffhlfzirdxiftrcofzaz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmaGxmemlyZHhpZnRyY29memF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2NDY0NDMsImV4cCI6MjA4MzIyMjQ0M30.BRrQbz4gWjOQF0A2_fPASXbIqewlJ-wJhAZtz5RF9us';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
