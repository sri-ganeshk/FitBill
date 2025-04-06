import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native';
interface MembershipCardSectionProps {
  label: String;
  membership: {
    value: String;
  };
  valueLabel?: string;
}

function MembershipCardSection({
  label,
  membership,
  valueLabel,
}: MembershipCardSectionProps) {
  return (
    <View>
      <View className="flex-row items-center mb-2 gap-2">
        <Text className="text-[#AAAAAA] text-base ">{label}</Text>
        <Text className="text-[#AAAAAA] text-base">
          {membership.value} {valueLabel}
        </Text>
      </View>
    </View>
  );
}

export default MembershipCardSection;
