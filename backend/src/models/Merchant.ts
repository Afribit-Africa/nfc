import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface MerchantAttributes {
  id: string;
  email: string;
  passwordHash: string;
  businessName?: string;
  blinkApiKey?: string;
  blinkWalletIdBTC?: string;
  blinkWalletIdUSD?: string;
  btcpayStoreId?: string;
  btcpayFactoryId?: string;
  btcpayApiKey?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface MerchantCreationAttributes extends Optional<MerchantAttributes, 'id' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export class Merchant extends Model<MerchantAttributes, MerchantCreationAttributes> implements MerchantAttributes {
  public id!: string;
  public email!: string;
  public passwordHash!: string;
  public businessName?: string;
  public blinkApiKey?: string;
  public blinkWalletIdBTC?: string;
  public blinkWalletIdUSD?: string;
  public btcpayStoreId?: string;
  public btcpayFactoryId?: string;
  public btcpayApiKey?: string;
  public isActive!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Merchant.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    businessName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    blinkApiKey: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Encrypted Blink API key',
    },
    blinkWalletIdBTC: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'BTC wallet ID from Blink',
    },
    blinkWalletIdUSD: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'USD wallet ID from Blink',
    },
    btcpayStoreId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    btcpayFactoryId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    btcpayApiKey: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Encrypted BTCPay API key',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'merchants',
    timestamps: true,
  }
);
