import { Injectable } from '@nestjs/common';
import { AccountDataService } from '~src/data/modules/account/account-data.service';
import { AccountEntity } from '~src/data/modules/account/entities/account.entity';
import {
  ClientContextRsAccount,
  ClientContextRsData,
  ClientContextRsProfile
} from '~src/http/modules/clients/dto/client-context-rs.dto';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { ClientInfoDataService } from '~src/data/modules/client-info/client-info-data.service';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { ClientContextV2RsValue } from '~src/http/modules/clients/dto/client-context-v2-rs.dto';

@Injectable()
export class ClientContextLogicService {
  constructor(
    private readonly accountDataService: AccountDataService,
    private readonly clientInfoDataService: ClientInfoDataService
  ) {}

  @Trace('ClientContextLogicService.getContext')
  async getContext(phone: string): Promise<ClientContextRsData> {
    const accounts: AccountEntity[] = await this.accountDataService.findAllActualByPhone(phone);
    const clientProfiles: ClientInfoEntity[] =
      await this.clientInfoDataService.findAllByPhone(phone);

    return {
      accounts: accounts.map((a) => this.accountsMapper(a)),
      profiles: clientProfiles.map((c) => this.profileMapper(c))
    };
  }

  private profileMapper(client: ClientInfoEntity): ClientContextRsProfile {
    return {
      loyaltyProgram: client.loyaltyProgram,
      retailPoint: client.retailPoint,
      clientType: client.clientType,
      fl: client.flInfo
        ? {
            firstName: client.flInfo.firstName,
            middleName: client.flInfo.middleName,
            lastName: client.flInfo.lastName,
            birthdayDate: client.flInfo.birthdayDate,
            passportSeries: client.flInfo.passportSeries,
            passportNumber: client.flInfo.passportNumber,
            issueDate: client.flInfo.issueDate,
            issuedBy: client.flInfo.issuedBy,
            registrationAddress: client.flInfo.registrationAddress
          }
        : null,
      ul: client.ulInfo
        ? {
            entityForm: client.ulInfo.entityForm,
            fullName: client.ulInfo.fullName,
            inn: client.ulInfo.inn,
            kpp: client.ulInfo.kpp,
            ogrn: client.ulInfo.ogrn,
            legalAddress: client.ulInfo.legalAddress,
            signerPosition: client.ulInfo.signerPosition,
            signerFio: client.ulInfo.signerFio,
            actingOn: client.ulInfo.actingOn,
            settlementAccount: client.ulInfo.settlementAccount,
            bankBik: client.ulInfo.bankBik,
            bankName: client.ulInfo.bankName,
            correspondentAccount: client.ulInfo.correspondentAccount
          }
        : null,
      ip: client.ipInfo
        ? {
            entityForm: client.ipInfo.entityForm,
            fullName: client.ipInfo.fullName,
            inn: client.ipInfo.inn,
            ogrnip: client.ipInfo.ogrnip,
            registrationAddress: client.ipInfo.registrationAddress,
            settlementAccount: client.ipInfo.settlementAccount,
            bankBik: client.ipInfo.bankBik,
            bankName: client.ipInfo.bankName,
            correspondentAccount: client.ipInfo.correspondentAccount
          }
        : null
    };
  }

  private accountsMapper(account: AccountEntity): ClientContextRsAccount {
    return {
      loyaltyProgram: account.client.loyaltyProgram,
      retailPoint: account.client.retailPoint,
      accountType: account.type,
      id: account.id,
      payments: account.payments
        .filter(
          (p) =>
            p.status !== PaymentStatus.EXPIRE &&
            p.status !== PaymentStatus.DONE &&
            p.status !== PaymentStatus.CANCEL
        )
        .map((payment) => ({
          id: payment.id,
          cost: payment.cost,
          plannedDate: payment.plannedDate
        }))
    };
  }

  @Trace('ClientContextLogicService.getContextV2')
  async getContextV2(phone: string) {
    const keySet = new Set<string>();

    const accountsMap: Map<string, ClientContextRsAccount[]> = await this.accountDataService
      .findAllActualByPhone(phone)
      .then((accounts) => {
        return accounts.map((a) => this.accountsMapper(a));
      })
      .then((convertedAccounts) => {
        const map = new Map<string, ClientContextRsAccount[]>();

        convertedAccounts.map((ac) => {
          const key = `${ac.retailPoint}:${ac.loyaltyProgram}`;
          if (!map.has(key)) {
            map.set(key, []);
          }
          map.get(key)?.push(ac);
        });

        return map;
      });

    const clientProfilesMap: Map<string, ClientContextRsProfile> = await this.clientInfoDataService
      .findAllByPhone(phone)
      .then((profiles) => {
        return profiles.map((p) => this.profileMapper(p));
      })
      .then((convertProfiles) => {
        const map = new Map<string, ClientContextRsProfile>();

        convertProfiles.map((p) => {
          const key = `${p.retailPoint}:${p.loyaltyProgram}`;
          keySet.add(key);
          map.set(key, p);
        });

        return map;
      });

    return Array.from(keySet.values()).reduce((acc, key) => {
      acc.set(key, {
        accounts: accountsMap.get(key)!,
        profile: clientProfilesMap.get(key)!
      });

      return acc;
    }, new Map<string, ClientContextV2RsValue>());
  }
}
