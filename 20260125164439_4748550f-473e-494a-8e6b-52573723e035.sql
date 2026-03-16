-- Prevent any updates to result_history to ensure academic results remain immutable
-- This protects against grade manipulation or fraudulent modifications

CREATE POLICY "No updates allowed on results" 
ON public.result_history 
FOR UPDATE 
USING (false);