
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lgxzcrzxyfitghrqdlhl.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxneHpjcnp4eWZpdGdocnFkbGhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwMjM1MDYsImV4cCI6MjA4MTU5OTUwNn0.7raj_yOKsI3XSd2JbU7VJAooeb1oQEP3swBBlvZLLy8';

export const supabase = createClient(supabaseUrl, supabaseKey);
