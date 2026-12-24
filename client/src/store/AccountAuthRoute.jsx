// OWNER: Aiswarya. Storefront auth route redirect defaults.
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import Auth from './Auth';

export default function AccountAuthRoute() {
  const location = useLocation();
  const [params] = useSearchParams();

  if (params.get('next')) return <Auth />;

  const nextParams = new URLSearchParams(location.search);
  nextParams.set('next', '/profile');

  return (
    <Navigate
      to={{ pathname: location.pathname, search: `?${nextParams.toString()}` }}
      replace
    />
  );
}
