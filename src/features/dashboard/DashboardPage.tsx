import WorkspaceEntry from '../planning-workspace/WorkspaceEntry';
import type { ModulePlaceholderProps } from '../../components/shared/ModulePlaceholder';

export default function DashboardPage(_props: ModulePlaceholderProps) {
  return <><section className="surface"><h2>Dashboard</h2><p>Los indicadores institucionales requieren integración de metas medibles, ponderaciones y líneas estratégicas autorizadas. No se muestran cifras institucionales simuladas.</p><p>En desarrollo local puedes consultar el Dashboard de demostración, separado de la sesión institucional y limitado a datos sintéticos autorizados.</p></section><WorkspaceEntry initialPage="Inicio" /></>;
}
