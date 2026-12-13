-- CreateTable
CREATE TABLE `Habito` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,
    `motivo` VARCHAR(191) NULL,
    `prioridade` ENUM('ALTA', 'MEDIA', 'BAIXA') NOT NULL,
    `duracaoNormal` INTEGER NOT NULL,
    `duracaoMinima` INTEGER NOT NULL,
    `horarioPreferido` VARCHAR(191) NOT NULL,
    `tipoMeta` ENUM('VEZES', 'TEMPO') NOT NULL,
    `valorMeta` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Missao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `data` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDENTE', 'CONCLUIDA', 'PULADA') NOT NULL DEFAULT 'PENDENTE',
    `habitoId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Missao` ADD CONSTRAINT `Missao_habitoId_fkey` FOREIGN KEY (`habitoId`) REFERENCES `Habito`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
