import type { Song } from "@/types/Song";
import SongCard from "@/components/dashboard/SongCard";

type RecommendationProps = {
    explanation: string;
    songs: Song[];
    viewMode: 'grid' | 'table';
    onViewModeChange: (mode: 'grid' | 'table') => void;
    likedSongs: Set<Song['id']>;
    onLike: (song: Song) => void;
    onPlay: (song: Song) => void;
    isLoading: boolean;
    errorMessage: string | null;
    showAll: boolean;
    onShowAll: () => void;
    onManualClick: () => void;
};


export default function RecommendationComponent(props: RecommendationProps) {
    const {
        explanation,
        songs,
        viewMode,
        onViewModeChange,
        likedSongs,
        onLike,
        onPlay,
        isLoading,
        errorMessage,
        showAll,
        onShowAll,
        onManualClick,
    } = props;
    const visibleSongs = showAll ? songs : songs.slice(0, 3);

    return (
        <>
            <div className="recommendations-header">
                <div className="rec-header-row">
                    <div>
                        <h2 className="rec-title">Your Soundtrack</h2>
                        <p className="rec-explanation" id="recExplanation">
                            {explanation}
                        </p>
                    </div>
                    <div className="view-toggle" id="viewToggle">
                        <button className={`view-toggle__btn ${viewMode === 'grid' ? 'active' : ''}`} id="gridViewBtn" title="Grid view" onClick={() => onViewModeChange('grid')}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="3" width="7" height="7" rx="1"/>
                                <rect x="14" y="3" width="7" height="7" rx="1"/>
                                <rect x="3" y="14" width="7" height="7" rx="1"/>
                                <rect x="14" y="14" width="7" height="7" rx="1"/>
                            </svg>
                        </button>
                        <button className={`view-toggle__btn ${viewMode === 'table' ? 'active' : ''}`} id="tableViewBtn" title="Table view" onClick={() => onViewModeChange('table')}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <line x1="3" y1="6" x2="21" y2="6"/>
                                <line x1="3" y1="12" x2="21" y2="12"/>
                                <line x1="3" y1="18" x2="21" y2="18"/>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            <div className={`songs-grid${viewMode === 'table' ? ' songs-grid--table' : ''}`}>
                {isLoading ? (
                    <div className="loading-state">
                        <div className="spinner" />
                        <p>Finding your perfect tracks…</p>
                    </div>
                ) : errorMessage || songs.length === 0 ? (
                    <div className="empty-state">
                        <p>{errorMessage || 'No songs found for this context.'}</p>
                        <button className="btn btn-outline btn-sm" onClick={onManualClick}>
                            Set weather manually
                        </button>
                    </div>
                ) : viewMode === 'table' ? (
                    <div className="songs-table">
                        <div className="songs-table__header">
                            <span className="songs-table__cell songs-table__cell--num">#</span>
                            <span className="songs-table__cell songs-table__cell--title">Title</span>
                            <span className="songs-table__cell songs-table__cell--artist">Artist</span>
                            <span className="songs-table__cell songs-table__cell--tags">Tags</span>
                            <span className="songs-table__cell songs-table__cell--actions" />
                        </div>
                        {visibleSongs.map((song, index) => (
                            <SongCard
                                key={song.id}
                                song={song}
                                view="table"
                                index={index}
                                isLiked={likedSongs.has(song.id)}
                                onLike={onLike}
                                onPlay={onPlay}
                            />
                        ))}
                    </div>
                ) : (
                    visibleSongs.map((song) => (
                        <SongCard
                            key={song.id}
                            song={song}
                            view="grid"
                            isLiked={likedSongs.has(song.id)}
                            onLike={onLike}
                            onPlay={onPlay}
                        />
                    ))
                )}
            </div>

            {!isLoading && !errorMessage && songs.length > 3 && !showAll && (
                <div className="show-more-wrapper">
                    <button className="btn btn-outline show-more-btn" onClick={onShowAll}>
                        Show More ({songs.length - 3} more)
                    </button>
                </div>
            )}
        </>
    )
};
