# GENBA MAP ER図

`db/migrations` のスキーマに基づく。

**図の見方:** このファイルを開いた状態で、コマンドパレット（Ctrl+Shift+P）→「Markdown: Open Preview」  
（または Ctrl+Shift+V）。Mermaid 対応のプレビューなら図が表示される。GitHub に載せる場合も README 同様に図になる。

## 業務ドメイン

```mermaid
erDiagram
  users ||--o{ accidents : "created_by"
  users ||--o{ accidents : "deleted_by"
  drivers ||--o{ accidents : "driver_id"
  accidents ||--o{ accident_photos : "accident_id"

  users {
    uuid id PK
    text display_name
    text email UK
    text role
    boolean email_verified
    text image
    timestamptz created_at
    timestamptz updated_at
  }

  drivers {
    uuid id PK
    text name
    timestamptz created_at
  }

  accidents {
    uuid id PK
    text public_id UK
    date occurred_on
    text location_name
    accident_type accident_type
    text summary
    geography location
    accident_status status
    uuid driver_id FK "NOT NULL"
    uuid created_by FK
    timestamptz deleted_at
    uuid deleted_by FK
    timestamptz created_at
    timestamptz updated_at
  }

  accident_photos {
    uuid id PK
    uuid accident_id FK
    text object_key UK
    text content_type
    integer sort_order
    timestamptz created_at
  }
```

### 関係

| 関係 | カーディナリティ | ON DELETE |
|------|------------------|-----------|
| `users` → `accidents.created_by` | 1 : 0..N | SET NULL |
| `users` → `accidents.deleted_by` | 1 : 0..N | SET NULL |
| `drivers` → `accidents.driver_id` | 1 : 0..N | RESTRICT |
| `accidents` → `accident_photos.accident_id` | 1 : 0..N | CASCADE |

`accidents.driver_id` は NOT NULL。
事故には担当ドライバーが必須で、事故行が残っているドライバーは削除できない。  
事故の削除は `deleted_at` を入れる論理削除。
`deleted_at` がある行は一覧・詳細・地図に出さない。
写真本体は R2 に置き、`accident_photos` にはキーと種類だけを残す。論理削除した事故の写真は配信しない。

### ENUM

- `accident_type`: 追突 / 接触 / 単独 / 出会い頭 / その他
- `accident_status`: 未対応 / 対応中 / 対応済
- `users.role`（CHECK）: システム管理者 / 一般

`accidents.location` は PostGIS `GEOGRAPHY(Point, 4326)`。未設定可。

## 認証（Better Auth）

```mermaid
erDiagram
  users ||--o{ auth_sessions : "user_id"
  users ||--o{ auth_accounts : "user_id"

  users {
    uuid id PK
    text email UK
    text role
  }

  auth_sessions {
    uuid id PK
    uuid user_id FK
    text token UK
    timestamptz expires_at
  }

  auth_accounts {
    uuid id PK
    uuid user_id FK
    text provider_id
    text account_id
    text password
  }

  auth_verifications {
    uuid id PK
    text identifier
    text value
    timestamptz expires_at
  }
```

| 関係 | ON DELETE |
|------|-----------|
| `users` → `auth_sessions.user_id` | CASCADE |
| `users` → `auth_accounts.user_id` | CASCADE |

`auth_verifications` にユーザーへの FK はない。  
`auth_accounts` は `(provider_id, account_id)` が UNIQUE。
