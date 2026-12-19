import MainLayout from './MainLayout';
import PageHeader from './PageHeader';

export default function DashboardLayout({ title, subtitle, actions, children }) {
  return (
    <MainLayout title={title}>
      <PageHeader title={title} subtitle={subtitle} actions={actions} />
      {children}
    </MainLayout>
  );
}
