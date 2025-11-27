import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { Merchant } from './Merchant';

interface SessionAttributes {
  id: string;
  merchantId: string;
  token: string;
  expiresAt: Date;
  createdAt?: Date;
}

interface SessionCreationAttributes extends Optional<SessionAttributes, 'id' | 'createdAt'> {}

export class Session extends Model<SessionAttributes, SessionCreationAttributes> implements SessionAttributes {
  public id!: string;
  public merchantId!: string;
  public token!: string;
  public expiresAt!: Date;

  public readonly createdAt!: Date;
}

Session.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    merchantId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'merchants',
        key: 'id',
      },
    },
    token: {
      type: DataTypes.TEXT,
      allowNull: false,
      unique: true,
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'sessions',
    timestamps: true,
    updatedAt: false,
  }
);

// Define associations
Merchant.hasMany(Session, { foreignKey: 'merchantId' });
Session.belongsTo(Merchant, { foreignKey: 'merchantId' });
