-- Solo lectura. No confia en nombre de aplicacion, login, PID o etiqueta del cliente.
WITH RequestState AS (
 SELECT CASE WHEN s.is_user_process=0 AND s.status=N'sleeping'
   AND r.command=N'BRKR TASK' AND r.status=N'background'
   AND COALESCE(r.blocking_session_id,0)=0
   AND NOT EXISTS (SELECT 1 FROM sys.dm_tran_session_transactions t
     WHERE t.session_id=r.session_id AND t.is_user_transaction=1)
   AND NOT EXISTS (SELECT 1 FROM sys.dm_tran_locks l
     WHERE l.request_session_id=r.session_id AND l.resource_database_id=DB_ID()
     AND l.request_mode IN (N'X',N'IX',N'SIX',N'Sch-M',N'BU',N'U',N'IU',N'SIU',N'UIX'))
   THEN 1 ELSE 0 END AS idleBroker
 FROM sys.dm_exec_requests r
 JOIN sys.dm_exec_sessions s ON s.session_id=r.session_id
 WHERE r.session_id<>@@SPID AND (r.database_id=DB_ID()
   OR EXISTS (SELECT 1 FROM sys.dm_tran_locks l WHERE l.request_session_id=r.session_id
     AND l.resource_database_id=DB_ID()
     AND l.request_mode IN (N'X',N'IX',N'SIX',N'Sch-M',N'BU',N'U',N'IU',N'SIU',N'UIX')))
)
SELECT
 (SELECT COUNT(*) FROM RequestState WHERE idleBroker=0) AS otherRequests,
 (SELECT COUNT(*) FROM RequestState WHERE idleBroker=1) AS ignoredIdleBrokerRequests,
 (SELECT COUNT(DISTINCT t.session_id) FROM sys.dm_tran_database_transactions d
   JOIN sys.dm_tran_session_transactions t ON t.transaction_id=d.transaction_id
   WHERE d.database_id=DB_ID() AND t.is_user_transaction=1
   AND t.session_id<>@@SPID) AS otherUserTransactions;
