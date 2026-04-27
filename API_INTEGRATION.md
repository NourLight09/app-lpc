# 🔌 Guide d'Intégration API - appLPC

## Configuration de l'API

### 1. Installation des dépendances
```bash
cd appLPC
npm install
```

### 2. Variables d'environnement
Créez un fichier `.env.local` à la racine de `appLPC` :

**Production:**
```env
EXPO_PUBLIC_API_URL=https://le-power-club-belfort-production.up.railway.app/api
```

**Développement local:**
```env
EXPO_PUBLIC_API_URL=http://localhost:1337/api
```

> **Note:** Sur Android/iOS, `localhost` ne fonctionne pas. Utilisez l'adresse IP de votre machine:
> ```env
> EXPO_PUBLIC_API_URL=http://192.168.x.x:1337/api
> ```

## Architecture

### Services
- **`services/api.ts`** - Client HTTP Axios configuré avec intercepteurs pour:
  - Gestion automatique des tokens JWT
  - Gestion des erreurs 401 (déconnexion)
  - Content-Type pré-configuré

### Hooks

#### `useAuth()`
Gère la connexion, inscription et déconnexion.

```tsx
import { useAuth } from '@/hooks/useAuth';

export default function LoginScreen() {
    const { login, register, logout, user, isAuthenticated } = useAuth();

    const handleLogin = async () => {
        try {
            await login('user@example.com', 'password');
            // Token sauvegardé automatiquement dans AsyncStorage
        } catch (error) {
            console.error('Login failed:', error);
        }
    };
}
```

#### `useFetch(endpoint)`
Récupère les données depuis l'API.

```tsx
import { useFetch } from '@/hooks/useFetch';

interface Mission {
    id: number;
    title: string;
    description: string;
    reward_points: number;
}

export default function MissionsScreen() {
    const { data: missions, loading, error, refetch } = useFetch<Mission[]>('missions?populate=*');

    if (loading) return <ActivityIndicator />;
    if (error) return <Text>Erreur</Text>;

    return (
        <FlatList
            data={missions}
            renderItem={({ item }) => <Text>{item.title}</Text>}
        />
    );
}
```

### Client API direct
Pour les requêtes plus complexes :

```tsx
import apiClient from '@/services/api';

// GET
const response = await apiClient.get('missions/1');

// POST
const response = await apiClient.post('missions', {
    title: 'New Mission',
    description: 'Description'
});

// PUT
const response = await apiClient.put('missions/1', {
    title: 'Updated Title'
});

// DELETE
await apiClient.delete('missions/1');
```

## Endpoints disponibles

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/auth/local` | Connexion |
| POST | `/auth/local/register` | Inscription |
| GET | `/missions` | Lister les missions |
| GET | `/missions/:id` | Détail mission |
| GET | `/rewards` | Lister les récompenses |
| GET | `/pricing-plans` | Lister les forfaits |
| GET | `/user-rewards` | Récompenses de l'utilisateur |

## Structure des réponses

### Réponse authentification
```json
{
  "jwt": "eyJhbGc...",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

### Réponse données (GET)
```json
{
  "data": [
    {
      "id": 1,
      "documentId": "abc123",
      "title": "Check-in Quotidien",
      "description": "Scannez le QR Code",
      "reward_points": 10
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "pageSize": 25,
      "total": 10
    }
  }
}
```

## Gestion des erreurs

```tsx
try {
    await login(email, password);
} catch (error: any) {
    const message = error.response?.data?.message?.message || 'Erreur inconnue';
    Alert.alert('Erreur', message);
}
```

## Bonnes pratiques

1. **Toujours utiliser les hooks** (`useAuth`, `useFetch`) plutôt que d'appeler directement le client API
2. **Vérifier `isAuthenticated`** avant d'accéder à des pages protégées
3. **Utiliser `refetch()`** pour rafraîchir les données
4. **Gérer les loading states** avec `ActivityIndicator`
5. **Afficher les erreurs** à l'utilisateur
6. **Ne jamais stocker les mots de passe** - le token JWT est géré automatiquement

## Test de l'API

```bash
# Démarrer l'app mobile
npm start

# Pour tester sur Android
npm run android

# Pour tester sur iOS
npm run ios

# Pour tester sur web
npm run web
```

### Vérifier la connexion
1. Ouvrir la page login
2. Entrer un email/password valide
3. Vérifier dans les logs que le token est sauvegardé
4. Naviguer vers le dashboard

## Débogage

**Activer les logs API :**
```tsx
// Dans services/api.ts, ajouter avant les interceptors:
apiClient.interceptors.request.use((config) => {
    console.log('🚀 API Request:', config.url, config.data);
    return config;
});

apiClient.interceptors.response.use((response) => {
    console.log('✅ API Response:', response.data);
    return response;
});
```

**Inspecter AsyncStorage :**
```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';

// Voir tous les tokens/données stockées
AsyncStorage.getAllKeys().then(keys => {
    console.log('Stored keys:', keys);
    AsyncStorage.multiGet(keys).then(items => {
        console.log('Stored data:', items);
    });
});
```

## Ressources

- [API Strapi](https://docs.strapi.io/dev-docs/api/rest)
- [Axios Documentation](https://axios-http.com/)
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)
