import { AlbumBrowser } from '@/features/library/album-browser';
import { AlbumSortFieldEnum, SortDirectionEnum } from '@/types/api-schema';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { PageHeader } from '@/layouts/user-layout';
import { PaginationControls } from '@/components/pagination-controls';
import { formatSlug } from '@/utils/format';
import { useAlbums } from '@/features/library/api/albums';
import { useCallback, useEffect } from 'react';
import { useIsMobile } from '@/hooks/use-is-mobile';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { usePreferences } from '@/hooks/use-preferences';

export default function AlbumsPage() {
  const navigate = useNavigate();
  const { isMobile } = useIsMobile();
  const { albumId } = useParams<{ albumId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageNumber = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1);
  const sortDirection = searchParams.get('sortDirection') === 'desc' ? SortDirectionEnum.desc : SortDirectionEnum.asc;
  const sortField = (searchParams.get('sortField') as AlbumSortFieldEnum | null) ?? ('album' as AlbumSortFieldEnum);
  const { preferences } = usePreferences();
  const { pageSize } = preferences;
  const query = {
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
    sortDirection,
    sortField,
  };
  const albumsQuery = useAlbums(query);
  const albums = albumsQuery.data?.albums ?? [];
  const expandedAlbumId = albumId ? Number(albumId) : null;
  const expandedAlbum =
    expandedAlbumId !== null ? (albums.find((album) => album.id === expandedAlbumId) ?? null) : null;

  const getAlbumUrl = useCallback(
    (id: number) => {
      const album = albums.find((item) => item.id === id);
      const path = `/albums/${id}/${formatSlug(album?.title ?? '')}`;
      return pageNumber > 1 ? `${path}?page=${pageNumber}` : path;
    },
    [albums, pageNumber],
  );

  const toggleAlbum = useCallback(
    (id: number) => {
      let newUrl = getAlbumUrl(id);
      if (id === expandedAlbumId) {
        newUrl = pageNumber > 1 ? `/albums?page=${pageNumber}` : '/albums';
      }
      navigate(newUrl);
    },
    [expandedAlbumId, getAlbumUrl, navigate, pageNumber],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        next.set('page', String(nextPage));
        next.set('sortDirection', query.sortDirection);
        next.set('sortField', query.sortField);
        return next;
      });
    },
    [setSearchParams],
  );

  useEffect(() => {
    if (!expandedAlbum || expandedAlbumId === null) {
      return;
    }
    const nextPath = getAlbumUrl(expandedAlbumId);
    const currentPath = window.location.pathname + window.location.search;
    if (currentPath !== nextPath) {
      navigate(nextPath, { replace: true });
    }
  }, [expandedAlbum, expandedAlbumId, getAlbumUrl, navigate]);

  const sortOptions: Record<string, string> = {
    album: 'Album',
    album_artist: 'Album Artist',
    date_added: 'Added date',
    date_released: 'Release date',
    rating: 'Rating',
    year: 'Year',
  };

  const sortItems = Object.keys(sortOptions).map((key) => {
    return {
      label: sortOptions[key],
      value: key,
    };
  });

  const updateSort = (patch: Partial<Pick<typeof query, 'sortField' | 'sortDirection'>>) => {
    const nextSortField = patch.sortField ?? query.sortField;
    const nextSortDirection = patch.sortDirection ?? query.sortDirection;
    setSearchParams((current) => {
      const updated = new URLSearchParams(current);
      updated.set('sortField', nextSortField);
      updated.set('sortDirection', nextSortDirection);
      updated.delete('page');
      return updated;
    });
  };

  return (
    <div className="relative">
      <title>Albums</title>
      {albumsQuery.isPending && (
        <p className="text-white-500" role="status">
          Loading…
        </p>
      )}
      {albumsQuery.isError && (
        <p className="text-destructive p-4" role="alert">
          Unable to load albums: {albumsQuery.error.message}
        </p>
      )}
      {albumsQuery.isSuccess && (
        <>
          {!isMobile && albumsQuery.data.total > 0 && (
            <PageHeader>
              <PaginationControls page={pageNumber} setPage={setPage} items={albumsQuery.data.total} />
            </PageHeader>
          )}
          {albumsQuery.data.albums.length === 0 && (
            <p className="text-muted-foreground p-4">
              {albumsQuery.data.total === 0 ? 'No albums found.' : 'No albums found on this page.'}
            </p>
          )}
          {albumsQuery.data.albums.length > 0 && (
            <>
              <div className="m-4 flex flex-row justify-center">
                <ButtonGroup className="mr-4">
                  {sortItems.map((item) => (
                    <Button
                      key={item.value}
                      variant="outline"
                      size="xs"
                      className={
                        query.sortField === item.value ? 'bg-foreground/10! text-foreground/75' : 'text-foreground/50'
                      }
                      onClick={() => updateSort({ sortField: item.value as AlbumSortFieldEnum })}
                    >
                      {item.label}
                    </Button>
                  ))}
                </ButtonGroup>
                <ButtonGroup>
                  <Button
                    variant="outline"
                    size="xs"
                    className={
                      query.sortDirection === 'asc' ? 'bg-foreground/10! text-foreground/75' : 'text-foreground/50'
                    }
                    onClick={() => updateSort({ sortDirection: SortDirectionEnum.asc })}
                  >
                    Ascending
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    className={
                      query.sortDirection === 'desc' ? 'bg-foreground/10! text-foreground/75' : 'text-foreground/50'
                    }
                    onClick={() => updateSort({ sortDirection: SortDirectionEnum.desc })}
                  >
                    Descending
                  </Button>
                </ButtonGroup>
              </div>
              <AlbumBrowser
                albums={albumsQuery.data.albums}
                expandedAlbumId={expandedAlbumId}
                onToggleAlbum={toggleAlbum}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
