-- Intentional refusal. No automatic destructive rollback of formulation or access history.
-- If activation fails, stop ONLY the isolated API and return to the unchanged presentation pilot.
-- Schema removal or backup restoration requires a separate inventory and explicit authorization.
THROW 53120,'Automatic destructive rollback is disabled; preserve data and obtain reviewed recovery approval.',1;
