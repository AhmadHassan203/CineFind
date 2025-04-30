"use client"

import type React from "react"
import { useState } from "react"
import { Text, TouchableOpacity, StyleSheet, View } from "react-native"
import Colors from "@/constants/Colors"

interface ReadMoreProps {
  text: string
  maxLength?: number
}

const ReadMore: React.FC<ReadMoreProps> = ({ text, maxLength = 250 }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  if (text.length <= maxLength) {
    return <Text style={styles.text}>{text}</Text>
  }

  return (
    <View>
      <Text style={styles.text}>{isExpanded ? text : `${text.substring(0, maxLength)}...`}</Text>
      <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)} style={styles.button}>
        <Text style={styles.buttonText}>{isExpanded ? "Read Less" : "Read More"}</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  text: {
    color: Colors.text.dark,
    fontSize: 16,
    fontFamily: "Poppins-Regular",
    lineHeight: 24,
  },
  button: {
    marginTop: 8,
    alignSelf: "flex-start",
  },
  buttonText: {
    color: Colors.primary.dark,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
  },
})

export default ReadMore
