"use client"
import {usePathname} from "next/navigation"
import {Header,Footer} from '../Layout'
import type {NativeRouteProps} from '../native/registry'
import {uiStringsFor} from '../../lib/ui-strings'
export function SiteHeader({config,currentPath}:Pick<NativeRouteProps,"config"> & {currentPath?:string}){const pathname=usePathname();const u=uiStringsFor(config.language);return <><a className="skip" href="#main">{u.fitSkip}</a><Header menuLabel={u.fitMenu} brand={<a className="logo" href="/"><img width="36" height="36" src={config.brandLogo || undefined} alt=""/>{u.fitBrand}</a>} links={config.nav.map(l=><a key={l.href} href={l.href} aria-current={(currentPath||pathname)===l.href?'page':undefined}>{l.label}</a>)} /></>}
export function SiteFooter({config}:Pick<NativeRouteProps,"config">){return <Footer smallprint={<>{config.footerNote} © 2026 {config.brandName} <a href="https://shipsite.ai/">ShipSite</a></>}>{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</Footer>}
