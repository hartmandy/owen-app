import { Alert, Platform } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Device from 'expo-device';
import * as MailComposer from 'expo-mail-composer';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { Pet, VetRecord } from '../types';
import I18n from '../i18n/i18n';

export class EmailService {
  static async diagnoseEmailIssues(): Promise<void> {
    try {
      const { isEmailAvailable, isSharingAvailable, isExpoGo } = await this.checkEmailAvailability();
      
      const diagnosticInfo = {
        emailAvailable: isEmailAvailable,
        sharingAvailable: isSharingAvailable,
        runningInExpoGo: isExpoGo,
        platform: Platform.OS,
        deviceType: Device.isDevice ? I18n.t('emailService.diagnostics.physicalDevice') : I18n.t('emailService.diagnostics.simulator'),
        hasMailAccounts: isEmailAvailable ? I18n.t('common.yes') : I18n.t('emailService.diagnostics.unknown'),
      };
      
      let message = I18n.t('emailService.diagnostics.report') + '\n\n';
      message += I18n.t('emailService.diagnostics.emailAvailable', { status: diagnosticInfo.emailAvailable ? '✅ ' + I18n.t('common.yes') : '❌ ' + I18n.t('common.no') }) + '\n';
      message += I18n.t('emailService.diagnostics.sharingAvailable', { status: diagnosticInfo.sharingAvailable ? '✅ ' + I18n.t('common.yes') : '❌ ' + I18n.t('common.no') }) + '\n';
      message += I18n.t('emailService.diagnostics.platform', { platform: diagnosticInfo.platform }) + '\n';
      message += I18n.t('emailService.diagnostics.deviceType', { type: diagnosticInfo.deviceType }) + '\n';
      message += I18n.t('emailService.diagnostics.expoGo', { status: diagnosticInfo.runningInExpoGo ? I18n.t('common.yes') : I18n.t('common.no') }) + '\n\n';
      
      if (!isEmailAvailable) {
        message += I18n.t('emailService.diagnostics.mailNotAvailable') + '\n';
        message += I18n.t('emailService.diagnostics.reasons') + '\n';
        message += I18n.t('emailService.diagnostics.shareMenuInfo') + '\n';
        message += I18n.t('emailService.diagnostics.shareOptions') + '\n';
        message += I18n.t('emailService.diagnostics.setupInstructions') + '\n';
      } else {
        message += I18n.t('emailService.diagnostics.emailWorking') + '\n\n';
        message += I18n.t('emailService.diagnostics.troubleshooting') + '\n';
        message += I18n.t('emailService.diagnostics.alternative') + '\n';
      }
      
      Alert.alert(I18n.t('emailService.diagnostics.title'), message);
    } catch (error) {
      Alert.alert(I18n.t('emailService.diagnostics.error'), I18n.t('emailService.diagnostics.errorMessage'));
    }
  }
  private static async proceedWithSharing(pet: Pet, record: VetRecord, isSharingAvailable: boolean): Promise<void> {
    if (!isSharingAvailable) {
      Alert.alert(I18n.t('emailService.sharing.notAvailable'), I18n.t('emailService.sharing.notAvailableMessage'));
      return;
    }

    if (record.filePath) {
      try {
        let shareUri = record.filePath;
        let shouldCleanup = false;

        if (record.filePath.startsWith('https://')) {
          // For Android, ensure proper file extension in downloaded file
          const fileExtension = Platform.OS === 'android' 
            ? (record.originalName?.split('.').pop() || 'file')
            : '';
          const fileName = Platform.OS === 'android'
            ? `document_${Date.now()}.${fileExtension}`
            : (record.fileName || 'document');
          
          const localUri = `${FileSystem.documentDirectory}${fileName}`;
          await FileSystem.downloadAsync(record.filePath, localUri);
          shareUri = localUri;
          shouldCleanup = true;
        }

        // Android-specific: verify file exists before sharing
        if (Platform.OS === 'android') {
          const fileInfo = await FileSystem.getInfoAsync(shareUri);
          if (!fileInfo.exists) {
            Alert.alert(I18n.t('common.error'), 'File not found');
            return;
          }
        }

        const shareOptions: any = {
          dialogTitle: I18n.t('emailService.sharing.dialogTitle', { petName: pet.name, title: record.title }),
        };

        // Android: only add mimeType if valid
        if (Platform.OS === 'android') {
          if (record.fileType && record.fileType !== 'undefined') {
            shareOptions.mimeType = record.fileType;
          }
        } else {
          // iOS: keep existing behavior
          shareOptions.mimeType = record.fileType;
        }

        await Sharing.shareAsync(shareUri, shareOptions);

        if (shouldCleanup) {
          // Android needs a longer delay before cleanup
          const cleanupDelay = Platform.OS === 'android' ? 3000 : 0;
          setTimeout(() => {
            FileSystem.deleteAsync(shareUri, { idempotent: true }).catch(() => {});
          }, cleanupDelay);
        }
      } catch (err) {
        Alert.alert(I18n.t('common.error'), I18n.t('emailService.sharing.failed'));
      }
    } else {
      Alert.alert(I18n.t('emailService.sharing.noFile'), I18n.t('emailService.sharing.noFileMessage'));
    }
  }

  private static async proceedWithMultipleSharing(pet: Pet, records: VetRecord[], isSharingAvailable: boolean): Promise<void> {
    if (!isSharingAvailable) {
      Alert.alert(I18n.t('emailService.sharing.notAvailable'), I18n.t('emailService.sharing.notAvailableMessage'));
      return;
    }

    const attachments: { path: string; record: VetRecord }[] = [];
    for (const record of records) {
      if (record.filePath) {
        attachments.push({ path: record.filePath, record });
      }
    }

    if (attachments.length === 0) {
      Alert.alert(I18n.t('emailService.sharing.noFiles'), I18n.t('emailService.sharing.noFilesMessage'));
      return;
    }

    // Android: Show selection dialog for multiple files
    if (Platform.OS === 'android' && attachments.length > 1) {
      const options = attachments.map((att, index) => ({
        text: att.record.title || `Record ${index + 1}`,
        onPress: () => this.proceedWithSharing(pet, att.record, isSharingAvailable)
      }));
      
      Alert.alert(
        I18n.t('emailService.sharing.selectFile'),
        I18n.t('emailService.sharing.selectFileMessage'),
        [
          ...options,
          { text: I18n.t('common.cancel'), style: 'cancel' }
        ]
      );
      return;
    }

    // iOS: Keep existing behavior of sharing files sequentially
    for (let i = 0; i < attachments.length; i++) {
      const { path, record } = attachments[i];
      try {
        let shareUri = path;
        let shouldCleanup = false;

        // Handle remote URLs
        if (path.startsWith('https://')) {
          const fileExtension = Platform.OS === 'android' 
            ? (record.originalName?.split('.').pop() || 'file')
            : '';
          const fileName = Platform.OS === 'android'
            ? `document_${Date.now()}_${i}.${fileExtension}`
            : (record.fileName || `document_${i}`);
          
          const localUri = `${FileSystem.documentDirectory}${fileName}`;
          await FileSystem.downloadAsync(path, localUri);
          shareUri = localUri;
          shouldCleanup = true;
        }

        const shareOptions: any = {
          dialogTitle: I18n.t('emailService.sharing.multipleDialogTitle', { petName: pet.name, title: record.title, current: i + 1, total: attachments.length }),
        };

        if (Platform.OS === 'android' && record.fileType && record.fileType !== 'undefined') {
          shareOptions.mimeType = record.fileType;
        } else if (Platform.OS === 'ios') {
          shareOptions.mimeType = record.fileType;
        }

        await Sharing.shareAsync(shareUri, shareOptions);
        
        if (shouldCleanup) {
          const cleanupDelay = Platform.OS === 'android' ? 3000 : 0;
          setTimeout(() => {
            FileSystem.deleteAsync(shareUri, { idempotent: true }).catch(() => {});
          }, cleanupDelay);
        }
        
        if (i < attachments.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (err) {
        // Silently continue with next file
      }
    }
  }

  static generatePetDetailsText(pet: Pet): string {
    const details = [];
    
    details.push(I18n.t('emailService.petDetails.name', { name: pet.name }));
    details.push(I18n.t('emailService.petDetails.species', { species: pet.species === 'other' ? pet.customSpecies || I18n.t('pets.species.other') : I18n.t(`pets.species.${pet.species}`) }));
    
    if (pet.breed) details.push(I18n.t('emailService.petDetails.breed', { breed: pet.breed }));
    if (pet.dateOfBirth) {
      const age = Math.floor((new Date().getTime() - pet.dateOfBirth.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
      details.push(I18n.t('emailService.petDetails.age', { age }));
      details.push(I18n.t('emailService.petDetails.dateOfBirth', { date: pet.dateOfBirth.toLocaleDateString() }));
    }
    if (pet.gender) details.push(I18n.t('emailService.petDetails.gender', { gender: pet.gender.charAt(0).toUpperCase() + pet.gender.slice(1) }));
    if (pet.weight && pet.weightUnit) details.push(I18n.t('emailService.petDetails.weight', { weight: pet.weight, unit: pet.weightUnit }));
    if (pet.color) details.push(I18n.t('emailService.petDetails.color', { color: pet.color }));
    if (pet.markings) details.push(I18n.t('emailService.petDetails.markings', { markings: pet.markings }));
    if (pet.microchipNumber) details.push(I18n.t('emailService.petDetails.microchip', { number: pet.microchipNumber }));
    
    if (pet.allergies) details.push(I18n.t('emailService.petDetails.allergies', { allergies: pet.allergies }));
    if (pet.medications) details.push(I18n.t('emailService.petDetails.medications', { medications: pet.medications }));
    if (pet.specialNeeds) details.push(I18n.t('emailService.petDetails.specialNeeds', { needs: pet.specialNeeds }));
    
    if (pet.veterinarianName) details.push(I18n.t('emailService.petDetails.veterinarian', { name: pet.veterinarianName }));
    if (pet.veterinarianPhone) details.push(I18n.t('emailService.petDetails.vetPhone', { phone: pet.veterinarianPhone }));
    if (pet.veterinarianAddress) details.push(I18n.t('emailService.petDetails.vetAddress', { address: pet.veterinarianAddress }));
    
    if (pet.insuranceName) details.push(I18n.t('emailService.petDetails.insurance', { name: pet.insuranceName }));
    if (pet.insuranceNumber) details.push(I18n.t('emailService.petDetails.insuranceNumber', { number: pet.insuranceNumber }));
    if (pet.insurancePolicyNumber) details.push(I18n.t('emailService.petDetails.policyNumber', { number: pet.insurancePolicyNumber }));
    
    if (pet.emergencyContactName) details.push(I18n.t('emailService.petDetails.emergencyContact', { name: pet.emergencyContactName }));
    if (pet.emergencyContactPhone) details.push(I18n.t('emailService.petDetails.emergencyPhone', { phone: pet.emergencyContactPhone }));
    if (pet.emergencyContactRelation) details.push(I18n.t('emailService.petDetails.relation', { relation: pet.emergencyContactRelation }));
    
    if (pet.notes) details.push(I18n.t('emailService.petDetails.notes', { notes: pet.notes }));
    
    return details.join('\n');
  }

  static generateSingleRecordEmailBody(pet: Pet, record: VetRecord): string {
    const petDetails = this.generatePetDetailsText(pet);
    
    let body = I18n.t('emailService.email.singleRecordIntro', { petName: pet.name }) + '\n\n';
    body += I18n.t('emailService.email.recordDetails') + '\n';
    body += I18n.t('emailService.email.title', { title: record.title }) + '\n';
    body += I18n.t('emailService.email.category', { category: record.category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) }) + '\n';
    body += I18n.t('emailService.email.date', { date: record.recordDate.toLocaleDateString() }) + '\n';
    if (record.description) {
      body += I18n.t('emailService.email.description', { description: record.description }) + '\n';
    }
    body += '\n' + I18n.t('emailService.email.petInfoHeader') + '\n';
    body += petDetails;
    
    return body;
  }

  static generateAllRecordsEmailBody(pet: Pet, records: VetRecord[]): string {
    const petDetails = this.generatePetDetailsText(pet);
    
    let body = I18n.t('emailService.email.allRecordsIntro', { petName: pet.name }) + '\n\n';
    body += I18n.t('emailService.email.recordsSummary') + '\n';
    
    records.forEach((record, index) => {
      body += `${index + 1}. ${record.title} (${record.recordDate.toLocaleDateString()})\n`;
      if (record.description) {
        body += `   - ${record.description}\n`;
      }
    });
    
    body += '\n' + I18n.t('emailService.email.petInfoHeader') + '\n';
    body += petDetails;
    
    return body;
  }

  static async checkEmailAvailability(): Promise<{
    isEmailAvailable: boolean;
    isSharingAvailable: boolean;
    isExpoGo: boolean;
  }> {
    const isEmailAvailable = await MailComposer.isAvailableAsync();
    const isSharingAvailable = await Sharing.isAvailableAsync();
    
    const isExpoGo = __DEV__ && (
      typeof navigator !== 'undefined' && 
      navigator.userAgent?.includes('Expo') ||
      process.env.EXPO_PUBLIC_ENVIRONMENT === 'development'
    );
    
    return {
      isEmailAvailable,
      isSharingAvailable,
      isExpoGo,
    };
  }

  static async sendSingleRecord(pet: Pet, record: VetRecord, recipientEmail?: string): Promise<void> {
    try {
      const { isEmailAvailable, isSharingAvailable, isExpoGo } = await this.checkEmailAvailability();
      
      if (!isEmailAvailable && !isSharingAvailable) {
        const message = isExpoGo 
          ? I18n.t('emailService.email.expoGoMessage')
          : I18n.t('emailService.email.notAvailableMessage');
          
        Alert.alert(I18n.t('emailService.email.notAvailable'), message);
        return;
      }
      
      if (!isEmailAvailable) {
        if (isSharingAvailable) {
          await this.proceedWithSharing(pet, record, isSharingAvailable);
          return;
        } else {
          Alert.alert(
            I18n.t('emailService.email.appNotInstalled'), 
            I18n.t('emailService.email.installMessage')
          );
          return;
        }
      }

      const subject = I18n.t('emailService.email.subject', { petName: pet.name, title: record.title });
      const body = this.generateSingleRecordEmailBody(pet, record);

      const attachments: string[] = [];
      if (record.filePath) {
        attachments.push(record.filePath);
      }

      if (isEmailAvailable) {
        try {
          const enhancedBody = body + '\n\n---\n' + I18n.t('emailService.email.sendNote');
          
          const emailOptions: MailComposer.MailComposerOptions = {
            subject,
            body: enhancedBody,
            attachments,
            recipients: recipientEmail ? [recipientEmail] : undefined,
          };
          
          const result = await MailComposer.composeAsync(emailOptions);
          
          if (result.status === MailComposer.MailComposerStatus.CANCELLED) {
            if (attachments.length > 0 && isSharingAvailable) {
              Alert.alert(
                I18n.t('emailService.email.cancelled'), 
                I18n.t('emailService.email.shareAlternative'),
                [
                  { text: I18n.t('common.no'), style: "cancel" },
                  { 
                    text: I18n.t('emailService.email.shareFile'), 
                    onPress: () => this.proceedWithSharing(pet, record, isSharingAvailable)
                  }
                ]
              );
            }
          } else if (result.status === MailComposer.MailComposerStatus.SAVED) {
            Alert.alert(I18n.t('emailService.email.savedDraft'), I18n.t('emailService.email.savedDraftMessage'));
          } else if (result.status === MailComposer.MailComposerStatus.SENT) {
            Alert.alert(I18n.t('emailService.email.sent'), I18n.t('emailService.email.sentSuccess'));
          } else {
            if (attachments.length > 0 && isSharingAvailable) {
              Alert.alert(
                I18n.t('emailService.email.issue'), 
                I18n.t('emailService.email.issueMessage'),
                [
                  { text: I18n.t('common.cancel'), style: "cancel" },
                  { 
                    text: I18n.t('emailService.email.shareFile'), 
                    onPress: () => this.proceedWithSharing(pet, record, isSharingAvailable)
                  },
                  {
                    text: I18n.t('emailService.email.checkDrafts'),
                    onPress: () => Alert.alert(I18n.t('emailService.email.checkMailApp'), I18n.t('emailService.email.checkDraftsMessage'))
                  }
                ]
              );
            } else {
              Alert.alert(
                I18n.t('emailService.email.statusUnknown'), 
                I18n.t('emailService.email.statusUnknownMessage')
              );
            }
          }
        } catch (emailError) {
          if (attachments.length > 0 && isSharingAvailable) {
            Alert.alert(
              I18n.t('common.error'), 
              I18n.t('emailService.status.errorMessage'),
              [
                { text: I18n.t('common.cancel'), style: "cancel" },
                { 
                  text: I18n.t('emailService.email.shareFile'), 
                  onPress: () => this.proceedWithSharing(pet, record, isSharingAvailable)
                }
              ]
            );
          } else {
            Alert.alert(I18n.t('emailService.email.error'), I18n.t('emailService.email.openError'));
          }
        }
      } else if (isSharingAvailable && attachments.length > 0) {
        Alert.alert(
          I18n.t('emailService.email.notAvailable'),
          I18n.t('emailService.email.shareInstead'),
          [
            { text: I18n.t('common.cancel'), style: "cancel" },
            {
              text: I18n.t('emailService.email.shareFile'),
              onPress: async () => {
                await Sharing.shareAsync(attachments[0], {
                  mimeType: record.fileType,
                  dialogTitle: I18n.t('emailService.sharing.dialogTitle', { petName: pet.name, title: record.title }),
                });
              },
            },
          ]
        );
      } else {
        Alert.alert(
          I18n.t('emailService.email.notAvailable'),
          I18n.t('emailService.email.noFileToShare'),
          [
            { text: I18n.t('common.ok') },
            {
              text: I18n.t('emailService.email.copyText'),
              onPress: () => {
                // Functionality could be added here if needed
              },
            },
          ]
        );
      }
    } catch (err) {
      Alert.alert(I18n.t('common.error'), I18n.t('emailService.status.sendError'));
    }
  }

  static async createShareableTextFile(pet: Pet, records: VetRecord[]): Promise<string> {
    const body = this.generateAllRecordsEmailBody(pet, records);
    
    const timestamp = new Date().toISOString().split('T')[0];
    const fileName = `${pet.name}_profile_${timestamp}.txt`;
    const filePath = `${FileSystem.documentDirectory}${fileName}`;
    
    await FileSystem.writeAsStringAsync(filePath, body, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    
    return filePath;
  }

  static async exportPetRecords(pet: Pet, records: VetRecord[], recipientEmail?: string): Promise<void> {
    try {
      const { isEmailAvailable, isSharingAvailable, isExpoGo } = await this.checkEmailAvailability();
      
      if (isEmailAvailable) {
        await this.sendAllRecords(pet, records, recipientEmail);
        return;
      }
      
      const petInfo = this.generateAllRecordsEmailBody(pet, records);
      const hasAttachments = records.some(r => r.filePath);
      
      const options: any[] = [
        { text: I18n.t('common.cancel'), style: "cancel" as const },
        {
          text: I18n.t('emailService.export.copyClipboard'),
          onPress: async () => {
            await Clipboard.setStringAsync(petInfo);
            Alert.alert(I18n.t('emailService.export.copied'), I18n.t('emailService.export.copiedMessage'));
          }
        }
      ];
      
      if (isSharingAvailable) {
        options.push({
          text: I18n.t('emailService.export.shareText'),
          onPress: async () => {
            const textFilePath = await this.createShareableTextFile(pet, records);
            await Sharing.shareAsync(textFilePath, {
              mimeType: 'text/plain',
              dialogTitle: I18n.t('emailService.export.completeProfile', { petName: pet.name }),
            });
            setTimeout(() => {
              FileSystem.deleteAsync(textFilePath, { idempotent: true }).catch(() => {});
            }, 5000);
          }
        });
        
        if (hasAttachments) {
          options.push({
            text: I18n.t('emailService.export.shareFiles'),
            onPress: () => this.proceedWithMultipleSharing(pet, records, isSharingAvailable)
          });
        }
      }
      
      Alert.alert(
        I18n.t('emailService.email.notAvailable'),
        isExpoGo 
          ? I18n.t('emailService.export.expoGoMessage')
          : I18n.t('emailService.export.noEmailMessage'),
        options
      );
      
    } catch (err) {
      Alert.alert(I18n.t('common.error'), I18n.t('emailService.export.failed'));
    }
  }

  static async sendAllRecords(pet: Pet, records: VetRecord[], recipientEmail?: string): Promise<void> {
    try {
      if (records.length === 0) {
        Alert.alert(I18n.t('emailService.allRecords.noRecords'), I18n.t('emailService.allRecords.noRecordsMessage'));
        return;
      }

      const { isEmailAvailable, isSharingAvailable, isExpoGo } = await this.checkEmailAvailability();
      
      if (!isEmailAvailable && !isSharingAvailable) {
        const message = isExpoGo 
          ? I18n.t('emailService.email.expoGoMessage')
          : I18n.t('emailService.allRecords.notAvailableMessage');
          
        Alert.alert(I18n.t('emailService.email.notAvailable'), message);
        return;
      }
      
      if (!isEmailAvailable) {
        if (isSharingAvailable) {
          await this.proceedWithMultipleSharing(pet, records, isSharingAvailable);
          return;
        } else {
          Alert.alert(
            I18n.t('emailService.email.appNotInstalled'), 
            I18n.t('emailService.email.installMessage')
          );
          return;
        }
      }

      const subject = I18n.t('emailService.allRecords.subject', { petName: pet.name });
      const body = this.generateAllRecordsEmailBody(pet, records);

      const attachments: string[] = [];
      for (const record of records) {
        if (record.filePath) {
          attachments.push(record.filePath);
        }
      }

      if (isEmailAvailable) {
        const enhancedBody = body + '\n\n---\n' + I18n.t('emailService.email.sendNote');
        
        const emailOptions: MailComposer.MailComposerOptions = {
          subject,
          body: enhancedBody,
          attachments,
          recipients: recipientEmail ? [recipientEmail] : undefined,
        };
        
        const result = await MailComposer.composeAsync(emailOptions);
        
        if (result.status === MailComposer.MailComposerStatus.CANCELLED) {
          Alert.alert(I18n.t('emailService.email.cancelled'), I18n.t('emailService.allRecords.cancelledMessage'));
        } else if (result.status === MailComposer.MailComposerStatus.SAVED) {
          Alert.alert(I18n.t('emailService.email.savedDraft'), I18n.t('emailService.email.savedDraftMessage'));
        } else if (result.status === MailComposer.MailComposerStatus.SENT) {
          Alert.alert(I18n.t('emailService.email.sent'), I18n.t('emailService.email.sentSuccess'));
        } else {
          Alert.alert(
            I18n.t('emailService.email.statusUnknown'), 
            I18n.t('emailService.allRecords.statusUnknownMessage')
          );
        }
      } else {
        Alert.alert(
          I18n.t('emailService.email.notAvailable'),
          I18n.t('emailService.allRecords.filesFound', { count: attachments.length }),
          [
            { text: I18n.t('common.cancel'), style: "cancel" },
            ...(attachments.length > 0
              ? [
                  {
                    text: I18n.t('emailService.allRecords.shareFirst'),
                    onPress: async () => {
                      if (isSharingAvailable) {
                        await Sharing.shareAsync(attachments[0], {
                          dialogTitle: I18n.t('emailService.allRecords.dialogTitle', { petName: pet.name }),
                        });
                      }
                    },
                  },
                ]
              : []),
          ]
        );
      }
    } catch (err) {
      Alert.alert(I18n.t('common.error'), I18n.t('emailService.status.sendAllError'));
    }
  }
}

export const emailService = EmailService;