import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import { useMsal } from '@azure/msal-react';
import { InteractionStatus } from '@azure/msal-browser';
import { loginRequest } from './auth/msalConfig';
import LoginPage from './components/LoginPage';
import AuthLoading from './components/AuthLoading';
import PageIntro from './components/shared/PageIntro';
import PageFooter from './components/layout/PageFooter';
const ModuleContent=lazy(()=>import('./app/ModuleContent'));
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import ModuleSearch from './components/layout/ModuleSearch';
import AppLayout from './components/layout/AppLayout';
import { sections } from './app/navigation';
import {shouldBlockAuthenticatedView} from './app/authDisplay';
import {canonicalSection,institutionalPage} from './app/workspaceNavigation';
const InstitutionalWorkspace=lazy(()=>import('./features/institutional/InstitutionalWorkspace'));


function App({ initialAuthError = null }: { initialAuthError?: string | null }){
  const { instance, accounts, inProgress } = useMsal();
  const [authError, setAuthError] = useState<string | null>(initialAuthError);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const redirectPending = useRef(false);

  const account = instance.getActiveAccount() ?? accounts[0] ?? null;

  const isAuthenticated = account !== null;

  const isAuthenticating =
    inProgress !== InteractionStatus.None || isRedirecting;

  const handleLogin = async () => {
    if (isAuthenticating || redirectPending.current) return;
    redirectPending.current = true;
    setAuthError(null);
    setIsRedirecting(true);

    try {
      await instance.loginRedirect(loginRequest);
    } catch {
      redirectPending.current = false;
      setIsRedirecting(false);
      setAuthError('No fue posible iniciar sesión con Microsoft 365. Inténtalo de nuevo. Si el problema continúa, contacta al soporte institucional.');
    }
  };

  const handleLogout = async () => {
    if (isAuthenticating || redirectPending.current) return;
    redirectPending.current = true;
    setAuthError(null);
    setIsRedirecting(true);

    try {
      await instance.logoutRedirect({
        account: account ?? undefined,
        postLogoutRedirectUri: window.location.origin + '/',
      });
    } catch {
      redirectPending.current = false;
      setIsRedirecting(false);
      setAuthError('No fue posible completar el cierre de sesión. Inténtalo de nuevo.');
    }
  };

  const [active,setActive]=useState('Inicio');
  const [collapsed,setCollapsed]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [search,setSearch]=useState('');
  const [showSearch,setShowSearch]=useState(false);
  const current=sections.find(s=>s.name===active)!;
  const navigate=(name:string,checked=false)=>{if(!checked&&(!window.dispatchEvent(new Event('pai:before-context-change',{cancelable:true}))||!window.dispatchEvent(new Event('pai:before-app-navigation',{cancelable:true}))))return;setActive(canonicalSection(name));setMobileOpen(false);setShowSearch(false);window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};
  const matches=sections.filter(s=>s.name.toLowerCase().includes(search.toLowerCase()));
  const priorPage=useRef(active);
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setShowSearch(false);setMobileOpen(false);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
  useEffect(()=>{if(priorPage.current!==active){document.getElementById('page-title')?.focus();priorPage.current=active;}},[active]);
  if (shouldBlockAuthenticatedView(inProgress,isAuthenticated,isRedirecting)) {
    return <AuthLoading />;
  }
  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} isAuthenticating={isAuthenticating} error={authError} />;
  }
  return (
    <AppLayout
      collapsed={collapsed}
      mobileOpen={mobileOpen}
      onCloseMobile={()=>setMobileOpen(false)}
      sidebar={
        <Sidebar
          active={active}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          sections={sections}
          onToggleCollapsed={()=>setCollapsed(!collapsed)}
          onCloseMobile={()=>setMobileOpen(false)}
          navigate={navigate}
        />
      }
      topbar={
        <Topbar
          active={active}
          onOpenMobile={()=>setMobileOpen(true)}
          mobileOpen={mobileOpen}
          onToggleSearch={()=>setShowSearch(!showSearch)}
          authControls={isAuthenticated && account ? (
  <div className="auth-user">
    <span className="auth-user-name">{account.name||'Cuenta institucional'}</span>
    <div
      className="avatar"
      title={account.username}
    >
      {(account.name || account.username)
        .charAt(0)
        .toUpperCase()}
    </div>

    <button
      type="button"
      className="auth-button"
      onClick={handleLogout}
      disabled={isAuthenticating}
      title={`Cerrar sesión de ${account.username}`}
    >
      Cerrar sesión
    </button>
  </div>
) : (
  <button
    type="button"
    className="auth-button"
    onClick={handleLogin}
    disabled={isAuthenticating}
  >
    {isAuthenticating
      ? 'Procesando...'
      : 'Iniciar sesión'}
  </button>
)}
        />
      }
      search={
        <ModuleSearch
          showSearch={showSearch}
          search={search}
          matches={matches}
          onSearchChange={e=>setSearch(e.target.value)}
          navigate={navigate}
        />
      }
    >
      {authError && <p className="auth-error" role="alert">{authError}</p>}
      <PageIntro active={active} current={current} />
      {institutionalPage(active)===null&&<Suspense fallback={<p role="status">Cargando tu espacio…</p>}><ModuleContent active={active} current={current} sections={sections} navigate={navigate}/></Suspense>}
      <Suspense fallback={<p role="status">Cargando tu espacio de trabajo…</p>}><InstitutionalWorkspace key={account.homeAccountId} section={active} account={account} navigate={name=>navigate(name,true)}/></Suspense>
      <PageFooter />
    </AppLayout>
  );
}
export default App;
