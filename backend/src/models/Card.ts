import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { Merchant } from './Merchant';

export enum CardStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  DISABLED = 'disabled',
  FAILED = 'failed',
}

interface CardAttributes {
  id: string;
  merchantId: string;
  cardUid: string;
  lnurlw?: string;
  pullPaymentId?: string;
  k0Encrypted?: string;
  k1Encrypted?: string;
  k2Encrypted?: string;
  k3Encrypted?: string;
  k4Encrypted?: string;
  status: CardStatus;
  lastUsedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface CardCreationAttributes extends Optional<CardAttributes, 'id' | 'status' | 'createdAt' | 'updatedAt'> {}

export class Card extends Model<CardAttributes, CardCreationAttributes> implements CardAttributes {
  public id!: string;
  public merchantId!: string;
  public cardUid!: string;
  public lnurlw?: string;
  public pullPaymentId?: string;
  public k0Encrypted?: string;
  public k1Encrypted?: string;
  public k2Encrypted?: string;
  public k3Encrypted?: string;
  public k4Encrypted?: string;
  public status!: CardStatus;
  public lastUsedAt?: Date;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Card.init(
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
    cardUid: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: {
        name: 'cards_cardUid_unique',
        msg: 'Card UID already exists'
      },
      comment: 'NFC card UID (7 bytes hex)',
    },
    lnurlw: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'LNURL-withdraw link from BTCPay',
    },
    pullPaymentId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'BTCPay pull payment ID for balance tracking',
    },
    k0Encrypted: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Encrypted PICC master key',
    },
    k1Encrypted: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Encrypted encryption key',
    },
    k2Encrypted: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Encrypted CMAC key',
    },
    k3Encrypted: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Encrypted application key 3',
    },
    k4Encrypted: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Encrypted application key 4',
    },
    status: {
      type: DataTypes.ENUM(...Object.values(CardStatus)),
      defaultValue: CardStatus.PENDING,
    },
    lastUsedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'cards',
    timestamps: true,
  }
);

// Define associations
Merchant.hasMany(Card, { foreignKey: 'merchantId' });
Card.belongsTo(Merchant, { foreignKey: 'merchantId' });
