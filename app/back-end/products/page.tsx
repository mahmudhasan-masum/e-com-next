import Productindex from '@/components/back-end/product/index/product-index'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import React from 'react'

export default function index() {
  return (
    <div>
     <div className='flex justify-between p-5'>
      <h1 className='text-3xl font-bold'>Our Products</h1>
      <Button
      nativeButton={false}
       render={
        <Link href="/back-end/products/creat">
       Create Products
     </Link>
      }></Button>
     </div>
     <Productindex />
    </div>
  )
}
