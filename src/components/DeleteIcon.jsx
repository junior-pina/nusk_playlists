import React from 'react';

const DeleteIcon = ({ 
  size = 24, 
  className = '', 
  style = {}, 
  onClick = null, 
  title = 'Excluir Playlist' 
}) => {
  return (
    <img
      src="/excluir-playlist.svg"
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

export default DeleteIcon;