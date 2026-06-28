import { getCosmeticProducts } from '@/app/actions/cosmetic-product'
import CosmeticsClient from './cosmetics-client'

export default async function CosmeticsPage() {
  const products = await getCosmeticProducts()

  return <CosmeticsClient initialProducts={products} />
}
