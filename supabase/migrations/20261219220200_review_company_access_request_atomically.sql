-- Serialize employer review decisions and update request, organization, and owner membership
-- in one transaction. Only the trusted backend service role can call this function.
CREATE OR REPLACE FUNCTION public.review_company_access_request(
  p_request_id uuid,
  p_decision text,
  p_reviewer_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_request public.company_access_requests%ROWTYPE;
  v_now timestamptz := pg_catalog.now();
  v_rows integer;
BEGIN
  IF p_decision IS NULL OR p_decision NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION USING
      ERRCODE = '22023',
      MESSAGE = 'decision_must_be_approved_or_rejected';
  END IF;

  SELECT *
  INTO v_request
  FROM public.company_access_requests
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION USING ERRCODE = 'P0002', MESSAGE = 'request_not_found';
  END IF;

  IF v_request.status <> 'pending' THEN
    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'request_already_reviewed';
  END IF;

  IF v_request.requester_id = p_reviewer_id THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'cannot_review_own_request';
  END IF;

  IF v_request.organization_id IS NOT NULL THEN
    UPDATE public.organizations
    SET
      verification_status = CASE WHEN p_decision = 'approved' THEN 'verified' ELSE 'rejected' END,
      verified_at = CASE WHEN p_decision = 'approved' THEN v_now ELSE NULL END,
      verified_by = CASE WHEN p_decision = 'approved' THEN p_reviewer_id ELSE NULL END,
      updated_at = v_now
    WHERE id = v_request.organization_id;
    GET DIAGNOSTICS v_rows = ROW_COUNT;
    IF v_rows <> 1 THEN
      RAISE EXCEPTION USING ERRCODE = 'P0002', MESSAGE = 'organization_not_found';
    END IF;

    UPDATE public.organization_memberships
    SET
      status = CASE WHEN p_decision = 'approved' THEN 'active' ELSE 'rejected' END,
      updated_at = v_now
    WHERE organization_id = v_request.organization_id
      AND user_id = v_request.requester_id;
    GET DIAGNOSTICS v_rows = ROW_COUNT;
    IF v_rows <> 1 THEN
      RAISE EXCEPTION USING ERRCODE = 'P0002', MESSAGE = 'owner_membership_not_found';
    END IF;
  END IF;

  UPDATE public.company_access_requests
  SET status = p_decision,
      reviewed_at = v_now,
      reviewed_by = p_reviewer_id
  WHERE id = v_request.id
    AND status = 'pending'
  RETURNING * INTO v_request;

  IF NOT FOUND THEN
    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'request_already_reviewed';
  END IF;

  RETURN pg_catalog.to_jsonb(v_request);
END;
$function$;

REVOKE ALL ON FUNCTION public.review_company_access_request(uuid, text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.review_company_access_request(uuid, text, uuid) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.review_company_access_request(uuid, text, uuid) TO service_role;
