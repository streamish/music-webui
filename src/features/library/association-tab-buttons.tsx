import { AssociationTypeEnum, type components } from '@/types/api-schema';
import { Button } from '../../components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Fragment, type JSX } from 'react';

type Association = components['schemas']['AssociationWithCreditsDto'];
type ViewingGroup = 'album-artists' | 'track-artists' | 'track-composers' | 'track-genres';

export function AssociationTabButtons({
  associationType,
  expandedAssociation,
  isAlbumArtists,
  className,
  viewingGroup,
  setViewingGroup,
}: {
  associationType: AssociationTypeEnum;
  expandedAssociation: Association | undefined;
  isAlbumArtists: boolean;
  className?: string;
  viewingGroup: ViewingGroup;
  setViewingGroup: (viewingGroup: ViewingGroup) => void;
}) {
  const composerCredits =
    expandedAssociation?.composerCredits.reduce((acc, curr) => acc + (curr?.tracks.length ?? 0), 0) ?? 0;
  const composer =
    composerCredits > 0 ? (
      <Button
        value="composer"
        size="xs"
        className={[
          viewingGroup === 'track-composers' ? 'bg-foreground/10! text-foreground/75' : ' text-foreground/50',
        ].join(' ')}
        variant={'outline'}
        onClick={() => setViewingGroup('track-composers')}
      >
        Composer credits ({composerCredits})
      </Button>
    ) : (
      <></>
    );
  const trackCredits =
    expandedAssociation?.artistCredits.reduce((acc, curr) => acc + (curr?.tracks.length ?? 0), 0) ?? 0;
  const track =
    trackCredits > 0 ? (
      <Button
        size="xs"
        value="track"
        className={[
          `hover:bg-muted/50`,
          viewingGroup === 'track-artists' ? 'bg-foreground/10! text-foreground/75' : ' text-foreground/50',
        ].join(' ')}
        variant={'outline'}
        onClick={() => setViewingGroup('track-artists')}
      >
        Track credits ({trackCredits})
      </Button>
    ) : (
      <></>
    );
  const albumCredits = expandedAssociation?.albumArtistCredits.length ?? 0;
  const album =
    albumCredits > 0 ? (
      <Button
        size="xs"
        value="album"
        className={[
          `hover:bg-muted/50`,
          viewingGroup === 'album-artists' ? 'bg-foreground/10! text-foreground/75' : ' text-foreground/50',
        ].join(' ')}
        variant={'outline'}
        onClick={() => setViewingGroup('album-artists')}
      >
        Album credits ({albumCredits})
      </Button>
    ) : (
      <></>
    );
  let items: JSX.Element[];
  switch (associationType) {
    case AssociationTypeEnum.artist:
      items = isAlbumArtists ? [album, track, composer] : [album, track, composer];
      break;
    case AssociationTypeEnum.composer:
      items = [composer, track, album];
      break;
    default:
      items = [];
  }
  return (
    <ButtonGroup className={className}>
      {items.map((item, index) => (
        <Fragment key={index}>{item}</Fragment>
      ))}
    </ButtonGroup>
  );
}
