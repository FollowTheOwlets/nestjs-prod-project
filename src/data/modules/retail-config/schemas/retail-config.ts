import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RetailConfigDocument = RetailConfig & Document;

export interface RetailConfigCommission {
  name: string;
  value: number;
}

@Schema({
  collection: 'retail_config',
  timestamps: false
})
export class RetailConfig {
  @Prop({ required: true, name: 'retail_point' })
  retailPoint: string;

  @Prop({ required: true, name: 'loyalty_program' })
  loyaltyProgram: string;

  @Prop({ required: true })
  host: string;

  @Prop({ required: true, name: 'return_url' })
  returnUrl: string;

  @Prop({ required: true, name: 'has_custom_offer_index' })
  hasCustomOfferIndex: boolean;

  @Prop({ required: true, name: 'offer_index' })
  offerIndex: number;

  @Prop({ required: false, name: 'offer_template_fl' })
  offerTemplateFL?: string;

  @Prop({ required: false, name: 'offer_template_ip' })
  offerTemplateIP?: string;

  @Prop({ required: false, name: 'offer_template_ul' })
  offerTemplateUL?: string;

  @Prop({ required: false, name: 'act_template_fl' })
  actTemplateFL?: string;

  @Prop({ required: false, name: 'act_template_ip' })
  actTemplateIP?: string;

  @Prop({ required: false, name: 'act_template_ul' })
  actTemplateUL?: string;

  @Prop({ required: false, name: 'report_template' })
  reportTemplate?: string;

  @Prop({ required: false, name: 'commissions' })
  commissions: RetailConfigCommission[];
}

export const RetailConfigSchema = SchemaFactory.createForClass(RetailConfig);
