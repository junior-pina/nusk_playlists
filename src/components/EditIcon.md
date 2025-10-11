# EditIcon Component

Componente de ícone reutilizável baseado no design fornecido, com gradiente roxo/azul e lápis.

## Uso Básico

```jsx
import EditIcon from './EditIcon';

// Uso simples
<EditIcon />

// Com tamanho personalizado
<EditIcon size={24} />

// Com evento de clique
<EditIcon 
  size={20} 
  onClick={() => console.log('Clicou!')} 
  title="Editar item"
/>

// Com classes CSS personalizadas
<EditIcon 
  size={18} 
  className="meu-icone-personalizado"
  style={{ margin: '10px' }}
/>
```

## Props

| Prop | Tipo | Padrão | Descrição |
|------|------|--------|-----------|
| `size` | number | 20 | Tamanho do ícone em pixels |
| `className` | string | '' | Classes CSS adicionais |
| `style` | object | {} | Estilos inline |
| `onClick` | function | null | Função executada ao clicar |
| `title` | string | "Editar" | Tooltip do ícone |

## Características

- **Gradiente moderno**: Roxo para azul (#a855f7 → #3b82f6)
- **Design responsivo**: Escala perfeitamente em qualquer tamanho
- **Acessível**: Inclui title para screen readers
- **Reutilizável**: Pode ser usado em qualquer lugar da aplicação
- **Customizável**: Aceita props para personalização

## Exemplos de Uso

### Em botões
```jsx
<button onClick={handleEdit}>
  <EditIcon size={16} />
  Editar
</button>
```

### Como ícone standalone
```jsx
<EditIcon 
  size={32} 
  onClick={handleEdit}
  className="edit-icon-large"
/>
```

### Em listas
```jsx
{items.map(item => (
  <div key={item.id}>
    <span>{item.name}</span>
    <EditIcon 
      size={18} 
      onClick={() => editItem(item.id)}
      title={`Editar ${item.name}`}
    />
  </div>
))}
```