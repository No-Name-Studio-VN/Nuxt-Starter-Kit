import { HeaderSearch } from '#components';
import { BLOG_CONTENT_PATH } from '../utils/blogPaths';
import { DOCS_CONFIG } from '../../docs.config';

export default defineNuxtPlugin(() => {
  registerExtension('header:actions', {
    id: 'content-search',
    order: 100,
    component: HeaderSearch,
  });

  const { blogBasePath } = useRuntimeConfig().public;
  DOCS_CONFIG.headerNav.forEach((item, index) => {
    registerNavItem('header', {
      id: `content-header-${index}`,
      order: index,
      labelKey: item.title,
      to: item.to === BLOG_CONTENT_PATH ? blogBasePath : (item.to ?? ''),
      target: item.target,
      showLinkIcon: item.showLinkIcon,
    });
  });
});
