import React, { useState } from 'react';

const SERVERS = [
  { id: 'vidsrc-to', name: 'Server 1 (vidsrc.to)', getUrl: (id) => `https://vidsrc.tw/embed/movie/${id}` },
  { id: 'vidsrc-xyz', name: 'Server 2 (vidsrc.xyz)', getUrl: (id) => `https://vidsrc.xyz/embed/movie/${id}` },
  { id: 'vidsrc-cc', name: 'Server 3 (vidsrc.cc)', getUrl: (id) => `https://vidsrc.cc/v2/embed/movie/${id}` },
  { id: 'vidsrc-me', name: 'Server 4 (vidsrc.me)', getUrl: (id) => `https://vidsrc.me/embed/movie?tmdb=${id}` },
];

const MoviePlayer = ({ movieId, title }) => {
  const [selectedServer, setSelectedServer] = useState(SERVERS[0]);

  if (!movieId) return null;

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Full Movie Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-gray-800 pb-3">
        <h1 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight">
          {title || 'Loading Title...'}
        </h1>

        {/* Server Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs text-gray-400 font-medium whitespace-nowrap mr-1">Server:</span>
          {SERVERS.map((server) => (
            <button
              key={server.id}
              onClick={() => setSelectedServer(server)}
              className={`text-xs px-2.5 py-1 rounded transition-all whitespace-nowrap font-medium ${selectedServer.id === server.id
                  ? 'bg-red-600 text-white font-bold shadow-md shadow-red-900/30'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
            >
              {server.name.split(' ')[1] || server.name}
            </button>
          ))}
        </div>
      </div>

      {/* 16:9 Video Player Iframe Container */}
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-gray-800 shadow-2xl shadow-black/80">
        <iframe
          key={`${selectedServer.id}-${movieId}`}
          src={selectedServer.getUrl(movieId)}
          title={title || 'Movie Player'}
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
          referrerPolicy="origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        />
      </div>
    </div>
  );
};

export default MoviePlayer;
