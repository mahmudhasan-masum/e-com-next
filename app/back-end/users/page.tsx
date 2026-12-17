
import { Button } from '@/components/ui/button'

import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { cookies } from 'next/headers'
import React from 'react'
import Createuser from '@/components/back-end/create-user'
import Usertabel from '@/components/back-end/user-tabel'
import UserCinet from '@/components/back-end/userCinet'

const users = [
    {
        id: 1,
        name: "Mahmud Hasan",
        email: "mahmud@gmail.com",
    },
    {
        id: 2,
        name: "Rahim Ahmed",
        email: "rahim@gmail.com",
    },
    {
        id: 3,
        name: "Karim Uddin",
        email: "karim@gmail.com",
    },
];
export default  function Users() {

  
  return (
   <UserCinet/>
  )
}
