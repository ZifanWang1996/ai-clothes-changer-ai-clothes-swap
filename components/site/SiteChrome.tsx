import {Header,Footer} from '../Layout'
import {AccountArea} from '../AccountArea'
import type {NativeRouteProps} from '../native/registry'
import {uiStringsFor} from '../../lib/ui-strings'
export function SiteHeader({config,route}:NativeRouteProps){const u=uiStringsFor(config.language);return <><a className="skip" href="#main">{u.fitSkip}</a><Header menuLabel={u.fitMenu} brand={<a className="logo" href="/"><img width="36" height="36" src={config.brandLogo || undefined} alt=""/>{u.fitBrand}</a>} links={config.nav.map(l=><a key={l.href} href={l.href} aria-current={route.path===l.href?'page':undefined}>{l.label}</a>)} actions={<AccountArea labels={{signIn:u.fitLogin,comingSoon:u.fitSoon,signOut:u.fitLogout,account:u.fitAccount,upgrade:u.fitUpgrade,manage:u.fitManage}}/>}/></>}
export function SiteFooter({config}:NativeRouteProps){return <Footer smallprint={<>{config.footerNote} © 2026 {config.brandName} <a href="https://shipsite.ai/">ShipSite</a></>}>{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</Footer>}
