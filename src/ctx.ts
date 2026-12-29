import {createContext,useContext} from 'react'
import type {DB,User} from './data'
export const Ctx=createContext<{db:DB;set:(f:(d:DB)=>DB)=>void;user?:User;toast:(s:string)=>void}>(null!)
export const useApp=()=>useContext(Ctx)
