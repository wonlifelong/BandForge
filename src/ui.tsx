import {forwardRef,type ComponentProps} from 'react'
import {clsx} from 'clsx'
import {twMerge} from 'tailwind-merge'
export const Button=forwardRef<HTMLButtonElement,ComponentProps<'button'>>(({className,...props},ref)=><button ref={ref} className={twMerge(clsx('inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 disabled:opacity-50',className))} {...props}/>)
Button.displayName='Button'
