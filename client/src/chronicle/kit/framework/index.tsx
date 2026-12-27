import { forwardRef, useMemo } from "react"
import { Link as RouterLink, useLocation, useNavigate, useParams as useRouterParams, useSearchParams as useRouterSearchParams } from "react-router-dom"

import type { InlineScriptProps, KitLink, KitLinkProps, KitParams, KitRouter, KitSearchParams } from "./types"

export type { InlineScriptProps, KitLink, KitLinkProps, KitParams, KitRouter, KitSearchParams } from "./types"

/*
 * The Vite + React Router 6 adapter (React 18), first written for Al Hasan and reused here, written to the Kit's
 * contract in ./types — this Chronicle commit ships only the Next.js adapter.
 * React 18 does not pass `ref` as a prop, so the link forwards it.
 */

const isExternal = (href: string) => /^[a-z]+:\/\//i.test(href)

const LinkImpl = forwardRef<HTMLAnchorElement, Omit<KitLinkProps, "ref">>(function KitLinkImpl({ href, replace, ...rest }, ref) {
  if (isExternal(href)) return <a ref={ref} href={href} {...rest} />
  return <RouterLink ref={ref} to={href} replace={replace} {...rest} />
})

export const Link = LinkImpl as unknown as KitLink

export function usePathname(): string {
  return useLocation().pathname
}

export function useParams(): KitParams {
  return useRouterParams()
}

export function useSearchParams(): KitSearchParams {
  return useRouterSearchParams()[0]
}

export function useRouter(): KitRouter {
  const navigate = useNavigate()
  return useMemo(
    () => ({
      push: (href: string) => (isExternal(href) ? window.location.assign(href) : navigate(href)),
      replace: (href: string) => (isExternal(href) ? window.location.replace(href) : navigate(href, { replace: true })),
      back: () => navigate(-1),
    }),
    [navigate]
  )
}

export function useBasePath(): string {
  return ""
}

export function InlineScript(_props: InlineScriptProps) {
  return null
}
