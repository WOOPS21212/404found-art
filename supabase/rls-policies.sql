-- Row Level Security (RLS) Policies for Portfolio Platform
-- Run this in Supabase SQL Editor to enable security policies

-- ============================================
-- PROJECTS TABLE POLICIES
-- ============================================

-- Enable RLS on projects table
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view published projects (public + authenticated users)
CREATE POLICY "Anyone can view published projects"
ON projects FOR SELECT
USING (
  (data->>'status' = 'published')
  OR
  auth.uid() IS NOT NULL  -- Authenticated users see everything
);

-- Policy: Only authenticated users can insert projects
CREATE POLICY "Authenticated users can insert projects"
ON projects FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Policy: Only authenticated users can update projects
CREATE POLICY "Authenticated users can update projects"
ON projects FOR UPDATE
USING (auth.uid() IS NOT NULL);

-- Policy: Only authenticated users can delete projects
CREATE POLICY "Authenticated users can delete projects"
ON projects FOR DELETE
USING (auth.uid() IS NOT NULL);

-- ============================================
-- EXTRACTION_HISTORY TABLE POLICIES
-- ============================================

-- Enable RLS on extraction_history table
ALTER TABLE extraction_history ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can manage extraction history
CREATE POLICY "Authenticated users can manage extraction history"
ON extraction_history FOR ALL
USING (auth.uid() IS NOT NULL);

-- ============================================
-- VERIFICATION QUERY
-- ============================================

-- Verify all policies are created
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename IN ('projects', 'extraction_history')
ORDER BY tablename, policyname;

-- ============================================
-- TESTING QUERIES (Optional)
-- ============================================

-- Test 1: Try to view draft projects without auth (should fail or return empty)
-- SELECT * FROM projects WHERE data->>'status' = 'draft';

-- Test 2: Try to view published projects without auth (should succeed)
-- SELECT * FROM projects WHERE data->>'status' = 'published';

-- Test 3: Try to update a project without auth (should fail)
-- UPDATE projects SET data = data WHERE id = 'some-project-id';
