import { LogOut, Mail, ShieldCheck, User as UserIcon, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Avatar, Badge, Button, Card } from '../components/ui';

const Settings = () => {
  const { user, logout } = useAuth();

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Account Settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          View your authenticated TaskFlow profile and session details.
        </p>
      </div>

      <Card
        title="Profile Information"
        description="Managed via your authenticated TaskFlow account."
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={user?.name} email={user?.email} size="lg" />
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {user?.name || 'TaskFlow User'}
              </h3>
              <p className="text-sm text-slate-500">{user?.email || 'No email available'}</p>
            </div>
          </div>

          <Badge variant="success" dot>
            Active Session
          </Badge>
        </div>

        <dl className="mt-6 divide-y divide-slate-100 border-t border-slate-100 text-sm">
          <div className="flex items-center justify-between py-3.5">
            <dt className="flex items-center gap-2 text-slate-500">
              <UserIcon className="h-4 w-4 text-slate-400" />
              Full Name
            </dt>
            <dd className="font-medium text-slate-900">{user?.name || '—'}</dd>
          </div>

          <div className="flex items-center justify-between py-3.5">
            <dt className="flex items-center gap-2 text-slate-500">
              <Mail className="h-4 w-4 text-slate-400" />
              Email Address
            </dt>
            <dd className="font-medium text-slate-900">{user?.email || '—'}</dd>
          </div>

          {memberSince && (
            <div className="flex items-center justify-between py-3.5">
              <dt className="flex items-center gap-2 text-slate-500">
                <Calendar className="h-4 w-4 text-slate-400" />
                Member Since
              </dt>
              <dd className="font-medium text-slate-900">{memberSince}</dd>
            </div>
          )}

          <div className="flex items-center justify-between py-3.5">
            <dt className="flex items-center gap-2 text-slate-500">
              <ShieldCheck className="h-4 w-4 text-slate-400" />
              Authentication
            </dt>
            <dd className="font-medium text-slate-700">HttpOnly JWT Cookie</dd>
          </div>
        </dl>
      </Card>

      <Card
        title="Session"
        description="Sign out of your current TaskFlow session on this browser."
      >
        <Button variant="outline" icon={LogOut} onClick={logout}>
          Log out
        </Button>
      </Card>
    </div>
  );
};

export default Settings;
