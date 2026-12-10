import {
  Entity,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Role } from '../../roles/entities/roles.entity.js';
import { Permission } from './permissions.entity.js';

// alias lokal, sama fungsinya dengan Relation dari typeorm
export type Relation<T> = T;

@Entity('role_permissions')
export class RolePermission {
  @PrimaryColumn({ name: 'role_id', type: 'uuid' })
  roleId: string;

  @PrimaryColumn({ name: 'permission_id', type: 'uuid' })
  permissionId: string;

  @ManyToOne(() => Role, (role) => role.rolePermissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'role_id' })
  role: Relation<Role>;

  @ManyToOne(
    () => Permission,
    (permission) => permission.rolePermissions,
    { onDelete: 'RESTRICT' },
  )
  @JoinColumn({ name: 'permission_id' })
  permission: Relation<Permission>;
}