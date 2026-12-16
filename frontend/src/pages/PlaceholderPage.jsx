import { Card, EmptyState, Badge } from '../components/ui';

const PlaceholderPage = ({ icon, title, description, badgeText = 'Phase 6' }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
        <Badge variant="info" dot>
          {badgeText}
        </Badge>
      </div>

      <Card padding="lg">
        <EmptyState
          icon={icon}
          title={`${title} view is ready for Phase 6`}
          description="The application shell, navigation, and reusable UI components are in place. Live task data and interactive controls will be connected next."
        />
      </Card>
    </div>
  );
};

export default PlaceholderPage;
