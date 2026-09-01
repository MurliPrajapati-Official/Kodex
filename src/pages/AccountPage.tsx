import React from 'react';
import { AccountSettingsPage, AccountTab } from '../components/AccountSettingsPage';
import { Product } from '../types';
import { useRouter } from '../context/RouterContext';

interface AccountPageProps {
  products: Product[];
}

export const AccountPage: React.FC<AccountPageProps> = ({ products }) => {
  const { route, navigateToAccount, navigateToCatalog, navigateToLegal } = useRouter();

  const validTabs: AccountTab[] = ['orders', 'vault', 'profile', 'preferences'];
  const currentTab: AccountTab = validTabs.includes(route.tab as AccountTab)
    ? (route.tab as AccountTab)
    : 'orders';

  return (
    <div className="animate-in fade-in duration-200">
      <AccountSettingsPage
        products={products}
        activeTab={currentTab}
        onTabChange={(newTab) => navigateToAccount(newTab)}
        onBackToCatalog={navigateToCatalog}
        onNavigateToLegal={navigateToLegal}
      />
    </div>
  );
};
