import React from 'react';
import { ProductDetailPage } from '../components/ProductDetailPage';
import { Product } from '../types';
import { useRouter } from '../context/RouterContext';
import { NotFoundPage } from './NotFoundPage';

interface ProductPageProps {
  products: Product[];
}

export const ProductPage: React.FC<ProductPageProps> = ({ products }) => {
  const { route, navigateToCatalog, navigateToAccount, navigateToLegal } = useRouter();

  // If a specific productId was requested in URL, verify it exists
  const targetProduct = route.productId
    ? products.find((p) => p.id === route.productId)
    : products[0];

  // If productId was invalid / not found, render 404 page
  if (!targetProduct) {
    return <NotFoundPage missingItem={route.productId} />;
  }

  return (
    <div className="animate-in fade-in duration-200">
      <ProductDetailPage
        product={targetProduct}
        onBackToCatalog={navigateToCatalog}
        onOpenVault={() => navigateToAccount('vault')}
        onNavigateToLegal={navigateToLegal}
      />
    </div>
  );
};
