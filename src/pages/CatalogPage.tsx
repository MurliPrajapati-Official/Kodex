import React, { useState } from 'react';
import { SearchHero } from '../components/SearchHero';
import { ProductCatalog } from '../components/ProductCatalog';
import { Product } from '../types';
import { useRouter } from '../context/RouterContext';

interface CatalogPageProps {
  products: Product[];
}

export const CatalogPage: React.FC<CatalogPageProps> = ({ products }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { navigateToProduct, navigateToAccount } = useRouter();

  return (
    <div className="animate-in fade-in duration-200">
      {/* Search & Hero Section */}
      <SearchHero
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        products={products}
        onSelectProduct={(p) => navigateToProduct(p.id)}
      />

      {/* Main Product Catalog Grid */}
      <ProductCatalog
        products={products}
        searchQuery={searchQuery}
        onSelectProduct={(p) => navigateToProduct(p.id)}
        onOpenLibrary={() => navigateToAccount('vault')}
      />
    </div>
  );
};
