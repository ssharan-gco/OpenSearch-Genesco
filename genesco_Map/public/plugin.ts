import {
  AppCategory,
  AppMountParameters,
  CoreSetup,
  CoreStart,
  DEFAULT_NAV_GROUPS,
  Plugin,
} from '../../../src/core/public';
import { SampleMapPluginSetup, SampleMapPluginStart, AppPluginStartDependencies } from './types';
import { ENTERPRISE_APP_ID, ENTERPRISE_APP_NAME, PLUGIN_ID, PLUGIN_NAME } from '../common';

// Side-nav "MAP" header. Reusing the same category id lets other map apps group under it.
const MAP_CATEGORY: AppCategory = {
  id: 'storeMapGroup',
  label: 'MAP',
  order: 500,
};

export class SampleMapPlugin implements Plugin<SampleMapPluginSetup, SampleMapPluginStart> {
  public setup(core: CoreSetup): SampleMapPluginSetup {
    const registerMapApp = (
      id: string,
      title: string,
      render: 'renderEnterpriseApp' | 'renderGenscoMapApp',
      order: number
    ) => {
      core.application.register({
        id,
        title,
        category: MAP_CATEGORY,
        order,
        async mount(params: AppMountParameters) {
          const application = await import('./application');
          const [coreStart, depsStart] = await core.getStartServices();
          return application[render](coreStart, depsStart as AppPluginStartDependencies, params);
        },
      });
    };

    registerMapApp(PLUGIN_ID, PLUGIN_NAME, 'renderGenscoMapApp', 6100);
    registerMapApp(ENTERPRISE_APP_ID, ENTERPRISE_APP_NAME, 'renderEnterpriseApp', 6101);

    // With nav-group navigation, apps not added to a group fall into "Custom".
    const link = [
      { id: PLUGIN_ID, category: MAP_CATEGORY, order: 410 },
      { id: ENTERPRISE_APP_ID, category: MAP_CATEGORY, order: 420 },
    ];
    core.chrome.navGroup.addNavLinksToGroup(DEFAULT_NAV_GROUPS.all, link);
    core.chrome.navGroup.addNavLinksToGroup(DEFAULT_NAV_GROUPS.observability, link);

    return {};
  }

  public async start(core: CoreStart): Promise<SampleMapPluginStart> {
    try {
      const { isBusinessUser } = await core.http.get<{ isBusinessUser: boolean }>(
        '/api/genesco_map/navigation_access'
      );
      if (typeof isBusinessUser !== 'boolean') {
        throw new Error('Invalid map navigation access response');
      }

      const navLinks = core.chrome.navLinks.getAll();
      if (!navLinks.some((link) => link.id === ENTERPRISE_APP_ID)) {
        throw new Error('Business View navigation link is not registered');
      }

      if (isBusinessUser) {
        let failedLinkId: string | undefined;
        navLinks.forEach((link) => {
          const updated = core.chrome.navLinks.update(link.id, {
            hidden: link.id !== ENTERPRISE_APP_ID,
          });
          if (!updated && !failedLinkId) failedLinkId = link.id;
        });
        if (failedLinkId) {
          throw new Error(`Unable to update navigation link "${failedLinkId}"`);
        }
      }
    } catch (cause) {
      const isLoginPage = window.location.pathname.endsWith('/app/login');
      const isUnauthorized =
        typeof cause === 'object' &&
        cause !== null &&
        'response' in cause &&
        typeof cause.response === 'object' &&
        cause.response !== null &&
        'status' in cause.response &&
        cause.response.status === 401;

      if (!isLoginPage || !isUnauthorized) {
        core.notifications.toasts.addError(
          cause instanceof Error ? cause : new Error(String(cause)),
          { title: 'Unable to apply sidenav access' }
        );
      }
    }

    return {};
  }

  public stop() {}
}
