// src/application/use-cases/waste/create-waste.use-case.ts
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

import { ReturnBaseDTO } from '../../dtos/base/return-base.dto';
import { CreateWasteDto } from '../../dtos/waste/create-waste.dto';
import { WasteDto } from '../../dtos/waste/waste.dto';
import { WasteMapper } from '../../mapper/waste.mapper';
import { IMAGE_UPLOAD_SERVICE } from '@/infrastructure/queue/rabbitmq.module';

import { WasteEntity } from '../../../domain/entities/waste.entity';
import { AddressEntity } from '../../../domain/entities/address.entity';
import { ReturnCodeEnum } from '../../../domain/enums/return-code.enum';
import { WasteRepositoryInterface } from '../../../domain/repositories/waste-repository.interface';
import { AddressRepositoryInterface } from '../../../domain/repositories/address-repository.interface';
import {
  ADDRESS_REPOSITORY_TOKEN,
  WASTE_REPOSITORY_TOKEN,
} from '../../../infrastructure/persistence/constants';

interface CreateWasteRequest {
  createWasteDto: CreateWasteDto;
  userId: string;
}

@Injectable()
export class CreateWasteUseCase {
  private readonly logger = new Logger(CreateWasteUseCase.name);

  constructor(
    @Inject(WASTE_REPOSITORY_TOKEN)
    private readonly wasteRepository: WasteRepositoryInterface,
    @Inject(ADDRESS_REPOSITORY_TOKEN)
    private readonly addressRepository: AddressRepositoryInterface,
    @Inject(IMAGE_UPLOAD_SERVICE)
    private readonly rabbitClient: ClientProxy, // RabbitMQ client
  ) {}

  async execute(request: CreateWasteRequest): Promise<ReturnBaseDTO<WasteDto>> {
    try {
      const { createWasteDto, userId } = request;
      this.logger.log(`Creating waste for user ${userId}`);

      // 1️⃣ Verifica se o endereço já existe
      const existingAddresses = await this.addressRepository.findAllByUserId(userId);
      let address = existingAddresses.find(
        (addr) =>
          addr.street === createWasteDto.address.street &&
          addr.number === createWasteDto.address.number &&
          addr.city === createWasteDto.address.city &&
          addr.state === createWasteDto.address.state &&
          addr.zipCode === createWasteDto.address.zipCode,
      );

      // 2️⃣ Cria novo endereço se não existir
      if (!address) {
        const addressEntity = new AddressEntity({
          ...createWasteDto.address,
          country: 'Brasil',
          userId,
        });
        address = await this.addressRepository.create(addressEntity);
        this.logger.log(`Created new address with ID: ${address.id}`);
      } else {
        this.logger.log(`Using existing address with ID: ${address.id}`);
      }

      // 3️⃣ Cria a entidade Waste
      const discardDateTime = new Date(createWasteDto.waste.discardDate);
      const wasteEntity = new WasteEntity({
        ...createWasteDto.waste,
        discardDate: discardDateTime,
        images: [], // As imagens serão preenchidas pelo worker
        userId,
        addressId: address.id,
      });

      const createdWaste = await this.wasteRepository.create(wasteEntity);
      this.logger.log(`Created waste with ID: ${createdWaste.id}`);

      // 4️⃣ Envio assíncrono de imagens para RabbitMQ (não bloqueia a API)
      if (createWasteDto.waste.images?.length) {
        createWasteDto.waste.images.forEach((base64Image) => {
          const message = {
            base64Image,
            userId,
            wasteId: createdWaste.id, // vincula a imagem ao resíduo
          };
          this.rabbitClient.emit('upload_image', message);
          this.logger.log(`Sent image to RabbitMQ for async processing`);
        });
      }

      // 5️⃣ Retorna DTO
      const wasteDto = WasteMapper.toDto(createdWaste);
      return {
        success: true,
        data: wasteDto,
        message: 'Resíduo criado com sucesso',
        code: ReturnCodeEnum.Success,
      };
    } catch (error) {
      this.logger.error(`Error creating waste: ${error}`);
      return {
        success: false,
        data: null,
        message: 'Erro interno do servidor',
        code: ReturnCodeEnum.InternalError,
      };
    }
  }
}
