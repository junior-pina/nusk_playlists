import React from 'react';

const ViewIcon = ({ 
  size = 24, 
  className = '', 
  style = {}, 
  onClick = null, 
  title = 'Visualizar Playlist' 
}) => {
  return (
    <img
      src="/visualizar-playlist.svg"
      alt={title}
      width={size}
      height={size}
      className={className}
      style={style}
      onClick={onClick}
      title={title}
    />
  );
};

export default ViewIcon;