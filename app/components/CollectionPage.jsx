import {useEffect, useState} from 'react';
import {useMatches} from 'react-router';
import {CollectionTemplate} from './CollectionTemplate';

/**
 * Collection page (PLP). The template is rendered on the server with the
 * first page of products and the SEO copy from the route loader
 * (`collectionPrerender`), so Google gets real product links without running
 * JavaScript (JS Rendering Audit). The Algolia client is created in the browser
 * after load and then takes over search, filters and paging as before.
 */
const CollectionPage = ({
  collection,
  vendor,
  applianceType,
  partType,
  model,
  custom,
  title,
  item,
  searchQuery,
  noFilter,
  prerender,
}) => {
  const [searchClient, setSearchClient] = useState(null);
  const [root] = useMatches();

  useEffect(() => {
    let isMounted = true;
    import('./CollectionPage.client').then((mod) => {
      if (isMounted) {
        setSearchClient(mod.createCollectionSearchClient());
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-[600px]">
      <CollectionTemplate
        customer={root?.data?.customer}
        searchQuery={searchQuery}
        noFilter={noFilter}
        item={item}
        custom={custom}
        title={title}
        collection={collection}
        vendor={vendor}
        searchClient={searchClient}
        applianceType={applianceType}
        partType={partType}
        model={model}
        initialSearch={prerender?.search}
        initialCollectionData={prerender?.collectionData}
      />
    </div>
  );
};

export {CollectionPage};
