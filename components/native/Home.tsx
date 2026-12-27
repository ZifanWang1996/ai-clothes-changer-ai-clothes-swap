import {Example} from './Fitting'
import {Reading} from "./Reading"
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,ToolFrame} from '../Layout'
import {uiStringsFor} from '../../lib/ui-strings'
import type {NativeRouteProps} from './registry'
import Fitting from './Fitting'
export default function Home(p:NativeRouteProps){return <><SiteHeader {...p}/><main id="main" className="ss-container"><HeroTool title={p.content.h1} intro={p.content.heroText}><ToolFrame label={p.content.h1}><Fitting u={uiStringsFor(p.config.language)}/></ToolFrame></HeroTool><Example u={uiStringsFor(p.config.language)}/><Reading {...p}/></main><SiteFooter {...p}/></>}
