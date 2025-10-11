import React from 'react';

const EditIcon = ({ 
  size = 52, 
  className = '', 
  style = {}, 
  onClick = null, 
  title = 'Editar' 
}) => {
  return (
    <img
      src="/editar playlist.svg"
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

export default EditIcon;